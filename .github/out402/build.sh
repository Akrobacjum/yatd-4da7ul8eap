#!/usr/bin/env bash
# Run in the root of the clean 0.40.1 checkout, never with signing material.
# Usage: bash ../kit/unsigned/build.sh ../v2raw.dat ../android-parts
set -euo pipefail
export LC_ALL=C.UTF-8 TZ=UTC
entry=$(realpath "${1:?missing game.dat}")
out=$(realpath -m "${2:?missing output directory}")
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
bt="$sdk/build-tools/36.0.0"
platform="$sdk/platforms/android-36/android.jar"
test -n "$sdk"
test -f "$entry"
test -x "$bt/d8" && test -s "$platform" && test -s "$bt/lib/apksigner.jar"
echo "6dee6233aa512a2c9699b0ecfb8085f3ff76b9bec68587f27fea717d0193c0f8  $entry" | sha256sum -c
python3 -B android/check_page.py "$entry" YATD
test ! -e "$out"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/{classes,res/drawable-xxxhdpi,assets/licenses,parts}
python3 - "$tmp/AndroidManifest.xml" <<'PY'
from pathlib import Path
import sys
src=Path('android/AndroidManifest.xml').read_text()
a='android:versionCode="14001" android:versionName="0.40.1-preview"'
b='android:versionCode="14002" android:versionName="0.40.2-preview"'
assert src.count(a)==1 or src.count(b)==1, "unexpected manifest"
assert 'package="pl.akrobacjum.yatd.preview.qa1354"' in src
Path(sys.argv[1]).write_text(src.replace(a,b))
u=Path("android/src/pl/akrobacjum/yatd/preview/MobileUpdate.java").read_text()
assert '/mobile/v2/' in u and '80 * 1024 * 1024' in u and 'SHA256withRSA' in u
js=Path("native/title-update.js").read_text()
assert "window.ydNativeUpdate" in js and "</script" not in js.lower() and len(js)<65536
PY
cp native/title-update.js "$tmp/assets/title-update.js"
cp assets/*-OFL.txt "$tmp/assets/licenses/"
cp icon-512.png "$tmp/res/drawable-xxxhdpi/icon.png"
cp -r android/res/values "$tmp/res/"
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$bt/aapt2" link -I "$platform" --manifest "$tmp/AndroidManifest.xml" -A "$tmp/assets" -o "$tmp/base.apk" "$tmp/res.zip"
javac -source 8 -target 8 -proc:none -encoding UTF-8 -bootclasspath "$platform:$bt/core-lambda-stubs.jar" -d "$tmp/classes" android/src/pl/akrobacjum/yatd/preview/*.java
"$bt/d8" --min-api 26 --lib "$platform" --output "$tmp" "$tmp"/classes/pl/akrobacjum/yatd/preview/*.class
test ! -e "$tmp/classes2.dex"
cp "$entry" "$tmp/assets/index.html"
(
 cd "$tmp"
 touch -t 202601010000.00 classes.dex assets/index.html
 zip -q -X base.apk classes.dex
 zip -q -X -0 base.apk assets/index.html
)
"$bt/zipalign" -f -P 16 4 "$tmp/base.apk" "$tmp/unsigned.apk"
"$bt/zipalign" -c -P 16 4 "$tmp/unsigned.apk"
"$bt/aapt" dump badging "$tmp/unsigned.apk" > "$tmp/badging"
grep -F "package: name='pl.akrobacjum.yatd.preview.qa1354' versionCode='14002' versionName='0.40.2-preview'" "$tmp/badging"
unzip -tq "$tmp/unsigned.apk"
unzip -p "$tmp/unsigned.apk" assets/title-update.js | cmp native/title-update.js -
cp "$bt/lib/apksigner.jar" "$tmp/parts/"
python3 - "$tmp/unsigned.apk" "$entry" "$tmp/parts" <<'PY'
from pathlib import Path
import sys,hashlib,zipfile,struct,json
apk,entry,out=map(Path,sys.argv[1:])
buf=apk.read_bytes()
page=entry.read_bytes()
with zipfile.ZipFile(apk) as z:
    assert z.namelist().count('assets/index.html')==1
    m=z.getinfo('assets/index.html')
    assert m.compress_type==zipfile.ZIP_STORED and m.file_size==m.compress_size==len(page)
    assert z.read(m)==page and z.read('classes.dex')[:4]==b'dex\n'
    assert buf[m.header_offset:m.header_offset+4]==b'PK\x03\x04'
    n,extra=struct.unpack_from('<HH',buf,m.header_offset+26)
    p=m.header_offset+30+n+extra
    assert p%4==0 and buf[p:p+len(page)]==page
(out/'head.apkpart').write_bytes(buf[:p])
(out/'tail.apkpart').write_bytes(buf[p+len(page):])
assert (out/'head.apkpart').read_bytes()+page+(out/'tail.apkpart').read_bytes()==buf
sha=lambda x: hashlib.sha256(x).hexdigest()
files={f.name:sha(f.read_bytes()) for f in sorted(out.iterdir())}
data=dict(version='0.40.2-preview',versionCode=14002,bytes=len(buf),sha256=sha(buf),
          entryOffset=p,entryBytes=len(page),entrySha256=sha(page),files=files)
(out/'assembly.json').write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps(data))
PY
(cd "$tmp/parts"; sha256sum head.apkpart tail.apkpart assembly.json apksigner.jar)
mkdir -p "$(dirname "$out")"
mv "$tmp/parts" "$out"
