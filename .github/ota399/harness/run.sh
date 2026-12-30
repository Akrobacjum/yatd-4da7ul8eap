#!/usr/bin/env bash
# Run from the repository root. Use the actual updater sources with a local
# download delegate. No signing material, native installation or network needed.
set -euo pipefail
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
here=$(cd "$(dirname "$0")" && pwd)
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
for tree in old old36; do
  if [[ "$tree" == old36 && ! -d "$tree" ]]; then
    echo 'Only 0.39.8 sources available; 0.36.0 tested as initial version on this client.'
    continue
  fi
  echo "Testing legacy client source from $tree"
  out="$temp/$tree"
  mkdir -p "$out/java" "$out/dotnet"
  java="$tree/android/src/pl/akrobacjum/yatd/preview/MobileUpdate.java"
  cs="$tree/desktop/Update.cs"
  if [[ "$tree" == old ]]; then
    sed 's@/\*PACKAGED\*/@, OLD.equals(installed)?()->Files.newInputStream(Paths.get("old/mobile/game.dat")):null@' "$here/Legacy.java" > "$out/Legacy.java"
    sed 's@/\*PACKAGED\*/@, packaged@' "$here/Legacy.cs" > "$out/dotnet/Legacy.cs"
  else
    cp "$here/Legacy.java" "$out/"
    cp "$here/Legacy.cs" "$out/dotnet/"
  fi
  javac --release 17 -d "$out/java" "$java" "$out/Legacy.java"
  java -Xmx1g -cp "$out/java" pl.akrobacjum.yatd.preview.Legacy "$cs" "$out"
  cp "$cs" "$out/dotnet/Update.cs"
  cat > "$out/dotnet/Legacy.csproj" <<'XML'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <NuGetAudit>false</NuGetAudit>
  </PropertyGroup>
</Project>
XML
  dotnet build "$out/dotnet/Legacy.csproj" -c Release --nologo -v quiet
  dotnet "$out/dotnet/bin/Release/net8.0/Legacy.dll" "$out"
done
