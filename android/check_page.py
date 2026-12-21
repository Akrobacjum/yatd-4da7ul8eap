"""Validate the page variant before signing and again inside the built APK."""
import re
import sys
from pathlib import Path

CONFIG = 'https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json'
SYNC = 'https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1'
ENDPOINTS = {CONFIG, SYNC, 'https://script.google.com/macros/s/', 'https://script.googleusercontent.com'}


def check_page(html, demo):
    directive = re.search(rb'connect-src ([^;]+);', html[:2048])
    if not directive or b'navigator.serviceWorker.register(' in html:
        raise ValueError('Expected a standalone Android page with a network policy')
    targets = directive.group(1).decode('ascii').split()
    if demo:
        if targets != ["'none'"] or b'script.google.com/macros' in html or b'const ydSharingKey=' in html:
            raise ValueError('The demo must remain offline')
    elif (set(targets) != ENDPOINTS or b'const ydSharingKey=' not in html
          or b'https://appassets.androidplatform.net' not in html or b'window.YD.androidReports=true;' not in html):
        raise ValueError('Build the Android page with python3 build.py --android')
    if re.search(rb'https://script\.google\.com/macros/s/[a-zA-Z0-9_-]+/exec', html):
        raise ValueError('Do not embed deployment credentials in the application')


if __name__ == '__main__':
    check_page(Path(sys.argv[1]).read_bytes(), demo=sys.argv[2] == 'YATD-Demo')
