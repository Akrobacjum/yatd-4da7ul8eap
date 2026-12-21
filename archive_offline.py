"""Generate the optional offline archive used by the preview APK and WebView2.

The inputs are the reviewed, offline-safe HTML files, not a network checkout.
Nothing in this module executes an old game. The archive UI separately isolates
the returned text in its temporary sandbox.
"""
import base64
import gzip
import json
from pathlib import Path
import re
import struct

BLOCK = 128 * 1024
MAP_LIMIT = 65536
PAIR = struct.Struct('<II')
VERSION = re.compile(r'v?[0-9]+(?:\.[0-9]+)*[a-z]?')
# Short landmarks resynchronise changed lines containing large inline atlases,
# audio or font data. Boundaries affect compression only, never interpretation.
MARK = re.compile(rb'AA[A-Z]|//[A-Za-z]|VG|\},?\x27|\x22,\x22')


def _pieces(data):
    for line in data.splitlines(keepends=True):
        if len(line) <= 8192:
            yield line
            continue
        start = 0
        for match in MARK.finditer(line):
            if match.end() - start >= 1024:
                yield line[start:match.end()]
                start = match.end()
        if start < len(line):
            yield line[start:]


def _encode(data):
    return base64.urlsafe_b64encode(gzip.compress(data, compresslevel=7, mtime=0)).decode('ascii')


def _plan_bytes(pairs):
    # Transpose the eight byte lanes. Consecutive revisions often differ only
    # in the low bytes of offsets. One independent map is at most ~512 KiB.
    return _encode(b''.join(pairs[i::PAIR.size] for i in range(PAIR.size)))


def archive_bundle(root: Path) -> str:
    """Return a self-contained JavaScript fragment for the offline build."""
    files = sorted(Path(root).glob('*.html'), key=lambda p: (p.stat().st_size, p.name))
    if not files:
        raise ValueError(f'No archived HTML files in {root}')
    corpus, known, maps, index = bytearray(), {}, [], {}
    pairs = bytearray()
    for path in files:
        version = path.stem
        if not VERSION.fullmatch(version):
            raise ValueError(f'Invalid archive version: {version!r}')
        raw = path.read_bytes()
        if not raw:
            raise ValueError(f'Empty archive file: {path.name}')
        raw.decode('utf-8')  # reject invalid input, preserve original bytes including BOM and CRLF
        spans = []
        for piece in _pieces(raw):
            pos = known.get(piece)
            if pos is None:
                pos = known[piece] = len(corpus)
                corpus.extend(piece)
            if spans and sum(spans[-1]) == pos:
                spans[-1][1] += len(piece)
            else:
                spans.append([pos, len(piece)])
        if pairs and len(pairs) // PAIR.size + len(spans) > MAP_LIMIT:
            maps.append(_plan_bytes(pairs))
            pairs.clear()
        index[version] = (len(maps), len(pairs) // PAIR.size, len(spans), len(raw))
        for span in spans:
            pairs.extend(PAIR.pack(*span))
    maps.append(_plan_bytes(pairs))
    pages = [_encode(corpus[i:i+BLOCK]) for i in range(0, len(corpus), BLOCK)]
    compact = lambda x: json.dumps(x, separators=(',', ':'), ensure_ascii=True)
    js = (_LOADER.replace('@INDEX@', compact(index)).replace('@SIZE@', str(BLOCK))
          .replace('@MAPS@', compact(maps)).replace('@PAGES@', compact(pages)))
    if re.search(r'</?script|<!--|-->|/script', js, re.I):
        raise ValueError('Unsafe inline archive fragment')
    return js


# Keep all data literals inside the function. At game startup there is no
# inflation, full archive buffer, DOM parsing, or per-version cache. One call
# inflates just one map and the necessary pages, at most one page at a time.
_LOADER = r"""
;window.ydArchiveHTML = async function(version) {
  const versions = @INDEX@;
  if (typeof version !== 'string' || !Object.prototype.hasOwnProperty.call(versions,version))
    throw new RangeError('Unknown archive version');
  const [mapId,first,count,size] = versions[version], pageSize = @SIZE@;
  const maps = @MAPS@;
  const pages = @PAGES@;
  async function inflate(data) {
    const binary = atob(data.replace(/-/g,'+').replace(/_/g,'/'));
    const bytes = new Uint8Array(binary.length);
    for (let i=0; i<binary.length; i++) bytes[i]=binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const map = await inflate(maps[mapId]), stride = map.length/8;
  const number = i => (map[i] | map[i+stride]<<8 | map[i+2*stride]<<16 | map[i+3*stride]<<24) >>> 0;
  if (!Number.isInteger(stride) || first+count>stride) throw Error('Invalid archive index');
  const copies = new Map();
  let end = 0;
  for (let i=first; i<first+count; i++) {
    let source = number(i), left = number(i+4*stride);
    if (!left || left>size-end) throw Error('Invalid archive range');
    while (left) {
      const id = Math.floor(source/pageSize), offset = source%pageSize;
      const n = Math.min(left,pageSize-offset);
      if (!copies.has(id)) copies.set(id,[]);
      copies.get(id).push(offset,end,n);
      source += n; end += n; left -= n;
    }
  }
  if (end!==size) throw Error('Incomplete archive');
  const html = new Uint8Array(size);
  for (const [id,ranges] of copies) {
    const data = await inflate(pages[id]);
    for (let i=0; i<ranges.length; i+=3) {
      const start = ranges[i], stop = start+ranges[i+2];
      if (stop>data.length) throw Error('Truncated archive page');
      html.set(data.subarray(start,stop),ranges[i+1]);
    }
  }
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(html);
};
"""
