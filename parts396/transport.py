"""Lossless transport for game.dat. Never used by the game or its updater."""
import base64, gzip, re, struct, zlib
_atlas=re.compile(rb'(id="(?:gh391-prev|gh39-text)"[^>]*>)([^<]*)(</script>)')
_tokens=rb'[A-Za-z0-9+/=_-]{512,}'

def game_source(old):
    """0.39.5 dictionary for byte-level block matching on uncompressed banks."""
    def decode(value):
        if not len(value)%4 and b'_' not in value and b'-' not in value:
            try:
                raw=base64.b64decode(value,validate=True)
                if base64.b64encode(raw)==value:
                    return b'\0#'+str(len(raw)).encode()+b'\0'+raw
            except ValueError:
                pass
        return b'\0+'+value+b'\0'
    head,main,archive=_split(old)
    # The source dictionary may contain unused entries. Keep both versions of
    # the archive so either compact or ordinary output can reuse its contents.
    prior=re.sub(rb'\0\+('+_tokens+rb')\0',lambda m:decode(m[1]),main)
    lite=re.sub(_tokens,lambda m:decode(m[0]),archive)
    return head+prior+lite+archive

def _split(game):
    streams=[]
    def unpack(m):
        streams.append(gzip.decompress(base64.b64decode(m[2],validate=True)))
        return m[1]+m[3]
    head=_atlas.sub(unpack,game)
    archive,main=streams
    return head,main,archive

def game_target(game):
    """Uncompressed envelope to pass as the second argument of blocks()."""
    head,main,archive=_split(game)
    encoded=struct.pack('>II',len(head),len(main))+head+main+archive
    if game_restore(encoded)!=game:
        raise ValueError('game.dat roundtrip mismatch')
    return encoded

def game_restore(envelope):
    """Recreate the exact distributed 0.39.6 gzip streams, including OS byte."""
    def as_b64(data):
        compressor=zlib.compressobj(9,zlib.DEFLATED,-15)
        result=compressor.compress(data)+compressor.flush()
        tail=struct.pack('<II',zlib.crc32(data),len(data))
        return base64.b64encode(b'\x1f\x8b\x08\x00\x00\x00\x00\x00\x02\xff'+result+tail)
    n,m=struct.unpack_from('>II',envelope)
    if n==0 or m==0 or n+m+8>=len(envelope):
        raise ValueError('Invalid game envelope')
    head=envelope[8:8+n]
    banks=iter([envelope[8+n+m:],envelope[8+n:8+n+m]])
    result,count=_atlas.subn(lambda m:m[1]+as_b64(next(banks))+m[3],head)
    if count!=2:
        raise ValueError('Invalid bank count')
    return result
