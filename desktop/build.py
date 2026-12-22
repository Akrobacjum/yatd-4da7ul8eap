"""Cross-build the Windows x64 game using pinned Microsoft NuGet packages."""
import argparse
import base64
import re
import hashlib
import os
from pathlib import Path
import platform
import shutil
import struct
import subprocess
import tarfile
import tempfile
import urllib.request
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
PACKAGES = {
    'microsoft.web.webview2': ('1.0.3405.78', 'd035807b2aaba871e8c014759626f566e96934e6ce6f0587056ee81d5228c373'),
    'microsoft.net.compilers.toolset': ('4.11.0', 'db165c75f0d0386d078d01448f96c93f8222320633e4fe828f5d1bf8c99b7d6f'),
    'microsoft.netframework.referenceassemblies.net48': ('1.0.3', '8a7e348538e7eb91351696911689f49e3d4f63f8bab517432bbe159b8b1104a2'),
}

def fetch(url, file, digest):
    if not file.exists():
        print('Downloading', url, flush=True)
        with urllib.request.urlopen(url, timeout=120) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise RuntimeError(f'Unexpected checksum for {url}')
        file.write_bytes(data)
    if hashlib.sha256(file.read_bytes()).hexdigest() != digest:
        raise RuntimeError(f'Invalid checksum for cached {file}')

def package(cache, name):
    v, digest = PACKAGES[name]
    archive = cache / f'{name}.zip'
    fetch(f'https://api.nuget.org/v3-flatcontainer/{name}/{v}/{name}.{v}.nupkg', archive, digest)
    root = cache / f'{name}-{v}'
    if not (root / '.ready').exists():
        with ZipFile(archive) as z:
            z.extractall(root)
        (root / '.ready').touch()
    return root

def compiler(cache):
    tasks = package(cache, 'microsoft.net.compilers.toolset') / 'tasks'
    if os.name == 'nt':
        return [tasks / 'net472/csc.exe']
    if shutil.which('dotnet'):
        host = 'dotnet'
    elif platform.system() == 'Linux' and platform.machine() == 'x86_64':
        archive = cache / 'runtime.tar.gz'
        fetch('https://builds.dotnet.microsoft.com/dotnet/Runtime/8.0.19/dotnet-runtime-8.0.19-linux-x64.tar.gz',
              archive, '485157f6a58b666b4d6422c5693063daf4d6fa314660ac7240cafc5ee73ef1c6')
        runtime = cache / 'dotnet-8.0.19'
        if not (runtime / '.ready').exists():
            with tarfile.open(archive, 'r:gz') as f:
                f.extractall(runtime, filter='data')
            (runtime / '.ready').touch()
        host = runtime / 'dotnet'
    else:
        host = 'dotnet'   # Requires local .NET 8 runtime on other build systems.
    return [host, tasks / 'netcore/bincore/csc.dll']

def verify_pe(file):
    b = file.read_bytes()
    h = struct.unpack_from('<I', b, 60)[0]
    if b[:2] != b'MZ' or b[h:h+6] != b'PE\x00\x00\x64\x86' or struct.unpack_from('<H', b, h+24+68)[0] != 2:
        raise RuntimeError('Expected Windows GUI x64 PE in ' + str(file))

def installer(stage, icon, version, out):
    """Pack the staged folder into one Setup program. Needs NSIS 3 (makensis)."""
    tool = shutil.which('makensis')
    if not tool:
        print('No installer: install NSIS (makensis) to get', out.name)
        return
    files = sorted(f.relative_to(stage) for f in stage.rglob('*') if f.is_file())
    folders = sorted({p for f in files for p in f.parents if p.parts}, reverse=True)
    back = lambda p: str(p).replace('/', '\\')
    remove = icon.with_name('remove.nsh')
    remove.write_text(''.join(f'Delete "$INSTDIR\\{back(f)}"\n' for f in files) +
                      ''.join(f'RMDir "$INSTDIR\\{back(d)}"\n' for d in folders), encoding='utf-8')
    side = icon.with_name('side.bmp')
    subprocess.run([shutil.which('magick') or 'convert', PROJECT/'icon-512.png', '-resize', '328x628^', '-gravity', 'center',
                    '-extent', '328x628', '-resize', '164x314!', '-type', 'TrueColor', '-define', 'bmp:format=bmp3', side], check=True)
    subprocess.run([tool, '-V2', '-WX', '-INPUTCHARSET', 'UTF8', f'-DVERSION={version}', f'-DSTAGE={stage}', f'-DICON={icon}', f'-DSIDE={side}',
                    f'-DREMOVE={remove}', f'-DOUT={out}', HERE/'installer.nsi'], check=True)
    print(f'Built {out}\nSHA256 {hashlib.sha256(out.read_bytes()).hexdigest()}')

def loading_page(version):
    def data(asset, kind):
        src = (PROJECT/'assets'/asset).read_bytes()
        return 'data:' + kind + ';base64,' + base64.b64encode(src).decode('ascii')
    draw = (PROJECT/'src/p7_draw.js').read_text(encoding='utf-8')
    heart = draw[draw.index('  const ydHeartFrames = []'):draw.index('  function ydHeartAway()')]
    title = (PROJECT/'src/title.js').read_text(encoding='utf-8')
    page = (HERE/'checking.html').read_text(encoding='utf-8')
    for key, value in {
        'YATD_VERSION': version,
        'YATD_PLATE_URI': data('plate.webp', 'image/webp'),
        'YATD_DISPLAY_URI': data('GrenzeGotisch.ttf', 'font/ttf'),
        'YATD_BODY_URI': data('alegreyasans-AlegreyaSans-Bold.ttf', 'font/ttf'),
        'YATD_SCENE_JS': heart + title,
    }.items():
        if page.count(key) != 1:
            raise ValueError('Missing loading screen token: ' + key)
        page = page.replace(key, value)
    return page.encode('utf-8')

def build(cache, out, page):
    if not page.is_file():
        raise FileNotFoundError(f'Build the game first. Missing {page}')
    payload = page.read_bytes()
    demo = page.name.lower() == 'demo.html'
    reports = b'window.YD.desktopReports=true;' in payload
    if (reports and demo) or b'window.YD.androidReports=true;' in payload:
        raise ValueError('Unexpected reporting mode for this Windows build.')
    if reports != (b'const ydSharingKey=' in payload) or reports != (b'script.google.com/macros/' in payload):
        raise ValueError('Use python build.py --desktop for opt-in reports or package the offline HTML.')
    cache.mkdir(parents=True, exist_ok=True)
    sdk = package(cache, 'microsoft.web.webview2')
    framework = package(cache, 'microsoft.netframework.referenceassemblies.net48') / 'build/.NETFramework/v4.8'
    cmd = compiler(cache)
    refs = [framework / (item + '.dll') for item in ('mscorlib', 'System', 'System.Core', 'System.Drawing', 'System.Windows.Forms')]
    web_libs = [sdk / 'lib/net462' / ('Microsoft.Web.WebView2.'+item+'.dll') for item in ('Core', 'WinForms')]
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        temp = Path(tmp)
        stage = temp / 'contentroot'
        (stage / 'content').mkdir(parents=True)
        (stage / 'content/index.html').write_bytes(payload)
        for lib in web_libs + [sdk / 'runtimes/win-x64/native/WebView2Loader.dll']:
            shutil.copyfile(lib, stage / lib.name)
        for file in ('LICENSE.txt', 'NOTICE.txt'):
            shutil.copyfile(sdk / file, stage / ('WebView2_' + file))
        notes = (HERE / 'START.txt').read_text(encoding='utf-8')
        if demo:
            cmd.append('-define:DEMO')
            notes = notes.replace('Playtest', 'Demo').replace('\\YATD\\', '\\YATD-Demo\\')
        elif reports:
            cmd.append('-define:DESKTOP_REPORTS')
            version, = set(re.findall(rb"PREVIEW   /   ([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})'", payload))
            if b"release:'" + version + b"'" not in payload:
                raise ValueError('Unexpected desktop game version')
            release = version.decode('ascii')
            (stage/'content/checking.html').write_bytes(loading_page(release))
            stamp = temp/'EmbeddedGame.cs'
            stamp.write_text('internal static class EmbeddedGame { internal const string Version = "' +
                             release + '"; }', encoding='utf-8')
            bridge = PROJECT/'native/title-update.js'
            if not bridge.is_file() or not bridge.stat().st_size:
                raise ValueError('Missing native/title-update.js')
            cmd.extend([stamp, HERE/'Update.cs', HERE/'SessionUpdates.cs',
                        '-resource:' + str(bridge) + ',title-update.js,private'])
        (stage / 'START.txt').write_text(notes, encoding='utf-8-sig')
        for license_file in sorted((PROJECT / 'assets').glob('*-OFL.txt')):
            (stage / 'licenses').mkdir(exist_ok=True)
            shutil.copyfile(license_file, stage / 'licenses' / license_file.name)
        tool = shutil.which('magick') or (shutil.which('convert') if os.name != 'nt' else None)
        if tool and (PROJECT / 'icon-512.png').exists():
            subprocess.run([tool, PROJECT / 'icon-512.png', '-define', 'icon:auto-resize=256,128,64,48,32,16', temp / 'icon.ico'], check=True)
            cmd.append('-win32icon:' + str(temp / 'icon.ico'))
        exe = stage / 'Gloomheart.exe'
        cmd += ['-nologo', '-noconfig', '-nostdlib+', '-langversion:latest', '-deterministic+',
                '-optimize+', '-target:winexe', '-platform:x64', '-codepage:65001', '-out:' + str(exe),
                '-win32manifest:' + str(HERE / 'app.manifest')]
        cmd += ['-reference:' + str(p) for p in refs + web_libs] + [HERE / 'YATD.cs']
        subprocess.run(cmd, check=True)
        verify_pe(exe)
        zip_path = out.with_name(out.name + '.zip')
        temp_zip = temp / 'windows.zip'
        with ZipFile(temp_zip, 'w') as archive:
            for file in sorted(stage.rglob('*')):
                if file.is_file():
                    member = ZipInfo(out.name + '/' + file.relative_to(stage).as_posix(), date_time=(2026,1,1,0,0,0))
                    member.external_attr = 0o644 << 16
                    archive.writestr(member, file.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(temp_zip) as archive:
            if archive.testzip() or archive.read(out.name + '/content/index.html') != payload:
                raise RuntimeError('Broken ZIP')
        shutil.copytree(stage, out, dirs_exist_ok=True)
        os.replace(temp_zip, zip_path)
        if reports and (temp / 'icon.ico').exists():
            installer(stage, temp / 'icon.ico', release, out.with_name(out.name + '-Setup.exe'))
        print(f'Built {zip_path}\nSHA256 {hashlib.sha256(zip_path.read_bytes()).hexdigest()}')

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--cache', type=Path, default=Path.home()/'.cache/yatd-windows')
    p.add_argument('--out', type=Path, default=HERE/'build/Gloomheart')
    p.add_argument('--page', type=Path, default=PROJECT/'desktop.html')
    a = p.parse_args()
    build(a.cache.resolve(), a.out.resolve(), a.page.resolve())
