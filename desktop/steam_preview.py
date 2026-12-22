"""Stage the tested Windows package and a preview-only SteamPipe VDF. No login, network, or upload."""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

REQUIRED = {
    'Dungeon Overlord.exe', 'content/index.html', 'WebView2Loader.dll',
    'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll',
    'WebView2_LICENSE.txt', 'WebView2_NOTICE.txt', 'START.txt',
    'licenses/grenzegotisch-OFL.txt', 'licenses/alegreyasans-OFL.txt', 'licenses/jersey10-OFL.txt',
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('package', type=Path)
    parser.add_argument('target', type=Path, help='New staging folder')
    parser.add_argument('--appid', type=int, required=True)
    parser.add_argument('--depot', type=int, required=True)
    args = parser.parse_args()
    if min(args.appid, args.depot) < 1:
        parser.error('Use the AppID and DepotID assigned by Steamworks')
    if args.target.exists():
        parser.error('Use a new empty staging location')
    with ZipFile(args.package) as archive:
        files = [PurePosixPath(f) for f in archive.namelist()]
        members = {str(PurePosixPath(*f.parts[1:])) for f in files}
        if (len(files) != len(members) or len({f.parts[0] for f in files}) != 1
                or members not in (REQUIRED, REQUIRED | {'content/checking.html'})):
            parser.error('Unexpected package. Use the original desktop/build.py ZIP')
        if archive.testzip():
            parser.error('Damaged package')
        content = args.target/'content'
        scripts = args.target/'scripts'
        scripts.mkdir(parents=True)
        (args.target/'output').mkdir()
        hashes = []
        for f in sorted(files):
            name = PurePosixPath(*f.parts[1:])
            dest = content/name
            dest.parent.mkdir(parents=True, exist_ok=True)
            data = archive.read(str(f))
            dest.write_bytes(data)
            hashes.append(hashlib.sha256(data).hexdigest() + '  ' + str(name))
        (args.target/'manifest.sha256').write_text('\n'.join(hashes) + '\n', encoding='utf8')
    vdf = scripts/f'app_build_{args.appid}.vdf'
    vdf.write_text(f'''"AppBuild"
{{
    "AppID" "{args.appid}"
    "Desc" "Dungeon Overlord Windows x64 preview"
    "Preview" "1"
    "ContentRoot" "../content"
    "BuildOutput" "../output"
    "Depots"
    {{
        "{args.depot}"
        {{
            "FileMapping"
            {{
                "LocalPath" "*"
                "DepotPath" "."
                "Recursive" "1"
            }}
        }}
    }}
}}
''', encoding='utf8')
    print(f'Staged {len(hashes)} files. Preview only. Nothing uploaded.\n{vdf}')

if __name__ == '__main__':
    main()
