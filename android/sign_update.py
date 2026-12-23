"""Prepare a signed Android game update offline. Requires cryptography >= 36."""
import argparse
import base64
import hashlib
import os
import re
import sys
import tempfile
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.serialization import pkcs12

from check_page import check_page

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import legal_pages

MAX_BYTES = 32 * 1024 * 1024
NUMBER = r'(?:0|[1-9][0-9]{0,2})'


def signed_manifest(page, version, package, keystore, password_file, alias):
    if not re.fullmatch(rf'{NUMBER}\.{NUMBER}\.{NUMBER}', version):
        raise ValueError('Expected a version X.Y.Z with each number in 0..999')
    if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+', package):
        raise ValueError('Invalid Android application ID')
    if not 0 < len(page) <= MAX_BYTES:
        raise ValueError('Expected an Android page up to 32 MiB')
    check_page(page, False)
    if b'window.ydArchiveHTML = async function(version)' not in page:
        raise ValueError('Rebuild with --android --pack-archive')
    if (f"PREVIEW   /   {version}'".encode() not in page
            or f"release:'{version}'".encode() not in page):
        raise ValueError('The Android page and update versions differ')

    password = password_file.read_bytes().rstrip(b'\r\n')
    if not password or b'\n' in password or b'\r' in password:
        raise ValueError('Expected one nonempty password line')
    identity = pkcs12.load_pkcs12(keystore.read_bytes(), password)
    if not identity.cert or identity.cert.friendly_name != alias.encode('utf-8'):
        raise ValueError('The requested signing alias was not found')
    key = identity.key
    if not isinstance(key, rsa.RSAPrivateKey) or key.key_size < 2048:
        raise ValueError('An RSA signing key of at least 2048 bits is required')

    digest = hashlib.sha256(page).hexdigest()
    header = (f'YATD-MOBILE-1\npackage={package}\nchannel=preview-1\n'
              f'version={version}\nsize={len(page)}\nsha256={digest}\n').encode('ascii')
    signature = key.sign(header, padding.PKCS1v15(), hashes.SHA256())
    identity.cert.certificate.public_key().verify(signature, header, padding.PKCS1v15(), hashes.SHA256())
    manifest = header + b'signature=' + base64.b64encode(signature) + b'\n'
    if len(manifest) > 4096:
        raise ValueError('The signed manifest exceeds 4096 bytes')
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--page', type=Path, default=Path('android.html'))
    parser.add_argument('--version', required=True)
    parser.add_argument('--package', required=True)
    parser.add_argument('--out', type=Path, default=Path('mobile'))
    parser.add_argument('--keystore', type=Path, required=True, help='Private PKCS#12 used to sign the APK')
    parser.add_argument('--password-file', type=Path, required=True)
    parser.add_argument('--alias', default='yatd-preview')
    args = parser.parse_args()
    # No update reaches players without the public data pages and a contact.
    legal_pages.check()
    try:
        out = args.out.resolve()
        for path in (args.keystore, args.password_file):
            if out in path.resolve().parents or out in path.absolute().parents:
                raise ValueError('Signing credentials must stay outside the update directory')
        with args.page.open('rb') as stream:
            page = stream.read(MAX_BYTES + 1)
        manifest = signed_manifest(page, args.version, args.package, args.keystore,
                                   args.password_file, args.alias)
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=out) as stage:
            # Publish the pointer last. A reader between renames detects a digest
            # mismatch and keeps the previous verified game until the next check.
            files = {'game.dat': page, 'update.txt': manifest}
            for name, content in files.items():
                (Path(stage) / name).write_bytes(content)
            for name in files:
                os.replace(Path(stage) / name, out / name)
        print(f'Signed Android {args.version} ({len(page)} bytes) in {out}')
    except (ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
