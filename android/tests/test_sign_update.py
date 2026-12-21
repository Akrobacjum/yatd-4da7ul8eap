"""Exercise the offline signing CLI using a disposable identity only."""
import base64
import hashlib
import secrets
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.serialization import pkcs12

ANDROID = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ANDROID))
from check_page import ENDPOINTS

PAGE = (f"connect-src {' '.join(sorted(ENDPOINTS))};\n"
        "window.YD.androidReports=true;const ydSharingKey='https://appassets.androidplatform.net';"
        "const title='PREVIEW   /   1.35.8', data={release:'1.35.8'};"
        "window.ydArchiveHTML = async function(version){};\r\n").encode()


class UpdateSignerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        private = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        name = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, 'Disposable test')])
        now = datetime.now(timezone.utc)
        cls.cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name)
                    .serial_number(x509.random_serial_number()).public_key(private.public_key())
                    .not_valid_before(now).not_valid_after(now + timedelta(days=1))
                    .sign(private, hashes.SHA256()))
        cls.password = secrets.token_hex(32).encode()
        cls.identity = pkcs12.serialize_key_and_certificates(
            b'yatd-preview', private, cls.cert, None,
            serialization.BestAvailableEncryption(cls.password))

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        (self.root / 'test.p12').write_bytes(self.identity)
        (self.root / 'pass').write_bytes(self.password + b'\r\n')
        (self.root / 'android.html').write_bytes(PAGE)

    def sign(self, *args):
        result = subprocess.run([
            sys.executable, '-B', str(ANDROID / 'sign_update.py'), '--version', '1.35.8',
            '--package', 'org.example.preview', '--password-file', 'pass',
            '--keystore', 'test.p12', *args], cwd=self.root, capture_output=True)
        self.assertNotIn(self.password, result.stdout + result.stderr)
        return result.returncode

    def test_signed_header_and_exact_bytes(self):
        self.assertEqual(self.sign(), 0)
        out = self.root / 'mobile'
        self.assertEqual({p.name for p in out.iterdir()}, {'update.txt', 'game.dat'})
        self.assertEqual((out / 'game.dat').read_bytes(), PAGE)
        header, signature = (out / 'update.txt').read_bytes().split(b'signature=')
        self.assertEqual(header, (
            'YATD-MOBILE-1\npackage=org.example.preview\nchannel=preview-1\nversion=1.35.8\n'
            f'size={len(PAGE)}\nsha256={hashlib.sha256(PAGE).hexdigest()}\n').encode())
        self.assertTrue(signature.endswith(b'\n'))
        self.cert.public_key().verify(base64.b64decode(signature[:-1], validate=True),
                                      header, padding.PKCS1v15(), hashes.SHA256())

    def test_reject_bad_inputs_before_replacing_either_file(self):
        out = self.root / 'mobile'
        out.mkdir()
        for name in ('game.dat', 'update.txt'):
            (out / name).write_bytes(b'old')
        for args in [('--package', 'bad\nname'), ('--version', '1.35.9'),
                     ('--alias', 'wrong'), ('--out', '.'), ('--keystore', 'absent.p12')]:
            with self.subTest(args=args):
                self.assertNotEqual(self.sign(*args), 0)
        self.assertFalse((self.root / 'absent.p12').exists())
        for broken in [PAGE.replace(b'1.35.8', b'1.35.80'),
                       PAGE.split(b'window.ydArchiveHTML')[0], PAGE.replace(b'connect-src', b'bad')]:
            (self.root / 'android.html').write_bytes(broken)
            self.assertNotEqual(self.sign(), 0)
        for name in ('game.dat', 'update.txt'):
            self.assertEqual((out / name).read_bytes(), b'old')


if __name__ == '__main__':
    unittest.main()
