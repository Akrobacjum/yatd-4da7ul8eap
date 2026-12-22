#!/usr/bin/env bash
# Standalone QA build. Requires SDK platform 36, Build Tools 36.0.0, JDK 17+ and zip.
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
bt="$sdk/build-tools/${BUILD_TOOLS_VERSION:-36.0.0}"
platform="$sdk/platforms/android-36/android.jar"
variant="YATD"
manifest=AndroidManifest.xml
page=../android.html
case "${1:-}" in
    --demo) variant=YATD-Demo; page=../demo.html ;;
    "") ;;
    *) echo 'Usage: bash android/build.sh [--demo]' >&2; exit 1 ;;
esac
entry="${YATD_HTML:-$page}"
output="$PWD/out/Dungeon Overlord.apk"
if [[ "$variant" = "YATD-Demo" ]]; then output="$PWD/out/Dungeon Overlord Demo.apk"; fi
key="${YATD_QA_KEY:-$HOME/.android/yatd-preview.keystore}"
if [[ ! -f "$entry" || ! -f "$platform" || ! -x "$bt/d8" ]]; then
    echo 'Build android.html with --android (or demo.html with --demo) and set ANDROID_HOME to the SDK root.' >&2
    exit 1
fi
python3 check_page.py "$entry" "$variant"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/{classes,res/drawable-xxxhdpi,assets} out
if [[ "$variant" = YATD-Demo ]]; then
    sed -e 's/package="pl.akrobacjum.yatd.preview.qa1354"/package="pl.akrobacjum.yatd.preview.demo"/' \
        -e '/android.permission.INTERNET/d' \
        -e 's/android:label="Dungeon Overlord"/android:label="Dungeon Overlord Demo"/' \
        "$manifest" > "$tmp/AndroidManifest.xml"
    manifest="$tmp/AndroidManifest.xml"
else
    python3 -c 'from pathlib import Path; text=Path("../native/title-update.js").read_text(encoding="utf-8"); assert "window.ydNativeUpdate" in text and "</script" not in text.lower() and len(text)<65536'
    cp ../native/title-update.js "$tmp/assets/title-update.js"
fi
cp "$entry" "$tmp/assets/index.html"
mkdir -p "$tmp/assets/licenses"
cp ../assets/*-OFL.txt "$tmp/assets/licenses/"
cp ../icon-512.png "$tmp/res/drawable-xxxhdpi/icon.png"
cp -r res/values "$tmp/res/"
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$bt/aapt2" link -I "$platform" --manifest "$manifest" -A "$tmp/assets" \
    -o "$tmp/package.apk" "$tmp/res.zip"
src=src/pl/akrobacjum/yatd/preview
if [[ -n "${ECJ_JAR:-}" ]]; then
    java -jar "$ECJ_JAR" -1.8 -proc:none -encoding UTF-8 -bootclasspath "$platform:$bt/core-lambda-stubs.jar" \
        -d "$tmp/classes" "$src"/*.java
else
    javac -source 8 -target 8 -encoding UTF-8 -bootclasspath "$platform:$bt/core-lambda-stubs.jar" \
        -d "$tmp/classes" "$src"/*.java
fi
"$bt/d8" --min-api 26 --lib "$platform" --output "$tmp" "$tmp"/classes/pl/akrobacjum/yatd/preview/*.class
(cd "$tmp" && zip -q package.apk classes.dex)
"$bt/zipalign" -f -P 16 4 "$tmp/package.apk" "$tmp/aligned.apk"
if [[ -n "${YATD_QA_KEY:-}" && ! -s "$key" ]]; then
    echo 'Configured signing key is missing.' >&2
    exit 1
fi
if [[ ! -f "$key" ]]; then
    (umask 077; mkdir -p "$(dirname "$key")"
     keytool -genkeypair -keystore "$key" -storepass android -keypass android \
       -alias yatd-preview -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=YATD Local Preview")
fi
if [[ -n "${YATD_QA_PASSWORD_FILE:-}" ]]; then
    test -s "$YATD_QA_PASSWORD_FILE"
    password="file:$YATD_QA_PASSWORD_FILE"
else
    password=pass:android
fi
"$bt/apksigner" sign --ks "$key" --ks-key-alias yatd-preview --ks-pass "$password" \
    --v4-signing-enabled false --out "$output" "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose "$output"
"$bt/zipalign" -c -P 16 4 "$output"
"$bt/aapt" dump badging "$output" | grep -E '^package:|^sdkVersion:|^targetSdkVersion:|^uses-permission:|^launchable-activity:'
echo "$output"
if [[ -n "${BUNDLETOOL_JAR:-}" ]]; then
    # Optional unsigned preview bundle. No production key is used.
    "$bt/aapt2" link --proto-format -I "$platform" --manifest "$manifest" \
      -A "$tmp/assets" -o "$tmp/base.proto" "$tmp/res.zip"
    mkdir -p "$tmp/module/"{manifest,dex}
    unzip -q "$tmp/base.proto" -d "$tmp/module"
    mv "$tmp/module/AndroidManifest.xml" "$tmp/module/manifest/"
    cp "$tmp/classes.dex" "$tmp/module/dex/"
    (cd "$tmp/module" && zip -rq "$tmp/base.zip" .)
    java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$tmp/base.zip" --output="$tmp/bundle.aab"
    java -jar "$BUNDLETOOL_JAR" validate --bundle="$tmp/bundle.aab"
    cp "$tmp/bundle.aab" "out/$variant-preview-unsigned.aab"
fi
