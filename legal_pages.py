"""Public pages about data, made from legal/. python legal_pages.py [--preview]

Writes prywatnosc.html and usun-konto.html for GitHub Pages. They need a contact
and the name of the person responsible for the data in legal/contact.json, and
the program stops without them. --preview writes to dist/ with sample details.
"""
import html
import json
import re
import sys
from pathlib import Path

R = Path(__file__).resolve().parent
SITE = 'akrobacjum.github.io/yatd-4da7ul8eap/'
SYNC = 'https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1'
PAGES = ('prywatnosc.html', 'usun-konto.html')


def contact():
    return json.loads((R / 'legal' / 'contact.json').read_text(encoding='utf8'))


def privacy():
    return json.loads((R / 'legal' / 'privacy.json').read_text(encoding='utf8'))


def missing():
    details = contact()
    absent = [key for key in ('controller', 'email') if not details[key].strip()]
    if 'email' not in absent and not re.fullmatch(r'[^@\s]+@[^@\s]+\.[a-z]{2,}', details['email']):
        absent.append('email')
    return absent


def fields():
    details = contact()
    return {'controller': details['controller'], 'email': details['email'],
            'months': str(details['reportMonths']), 'deletePage': SITE + 'usun-konto.html'}


STYLE = """:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#0d0c14;color:#eddfce;font:17px/1.5 system-ui,sans-serif}
main{max-width:720px;margin:auto;padding:24px 18px 64px}
h1{font-size:1.75em;line-height:1.2;color:#ffe4b9}h2{font-size:1.2em;margin:1.7em 0 .3em;color:#ffd08d}
p{margin:.5em 0}a{color:#9fe2d8}nav{display:flex;gap:18px;flex-wrap:wrap}
[lang][hidden]{display:none}button,input{font:inherit}
.lang{background:none;border:1px solid #7a6145;color:#ffe4b9;padding:6px 14px;cursor:pointer}
form{display:grid;gap:14px;margin:20px 0;padding:18px;border:1px solid #7a6145;background:#16141e}
form label{display:grid;gap:6px;font-weight:700}
form .check{display:flex;gap:10px;align-items:start;font-weight:400}.check input{width:20px;height:20px;flex:none;margin:3px 0 0}
input[type=text]{width:100%;min-height:46px;padding:8px 12px;background:#0b0c14;color:#fff4db;border:1px solid #876845}
form button{min-height:48px;background:#702f30;border:1px solid #ba6256;color:#ffe4d5;font-weight:700;cursor:pointer}
form button:disabled{opacity:.5;cursor:default}[role=status]{min-height:1.5em}.bad{color:#ffb4a1}.good{color:#a6e8bd}
"""
LANGUAGE = """const pick=lang=>{document.documentElement.lang=lang;
for(const n of document.querySelectorAll('[data-lang]'))n.hidden=n.dataset.lang!==lang;document.title=document.querySelector('h1:not([hidden])').textContent};
const first=new URLSearchParams(location.search).get('lang')||navigator.language;
pick(/^pl/i.test(first)?'pl':'en');
for(const b of document.querySelectorAll('.lang'))b.onclick=()=>pick(b.dataset.to);
"""


def page(body, script='', connect="'none'"):
    return f"""<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self'; connect-src {connect}; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><link rel="icon" href="icon-192.png">
<title>Gloomheart: Dungeon Roguelike</title><style>{STYLE}</style></head>
<body><main>
{body}
</main><script>{LANGUAGE}{script}</script></body></html>
"""


def both(tag, pair, extra=''):
    return ''.join(f'<{tag} data-lang="{lang}"{extra}>{text}</{tag}>\n' for lang, text in zip(('pl', 'en'), pair))


def filled(text, values):
    text = re.sub(r'\{(\w+)\}', lambda m: values[m[1]], text)
    text = html.escape(text, quote=False)
    text = text.replace(values['email'], f'<a href="mailto:{values["email"]}">{values["email"]}</a>')
    return text.replace(values['deletePage'], f'<a href="usun-konto.html">{values["deletePage"]}</a>')


SWITCH = '<button class="lang" type="button" data-lang="pl" data-to="en">English</button><button class="lang" type="button" data-lang="en" data-to="pl">Polski</button>'


def privacy_page(values):
    text = privacy()
    out = [SWITCH, both('h1', [t + ' - Gloomheart: Dungeon Roguelike' for t in ('Polityka prywatności', 'Privacy policy')])]
    for section in text['sections']:
        out.append(both('h2', section['title']))
        for line in section['text']:
            out.append(both('p', [filled(t, values) for t in line]))
    out.append(both('p', [f'Stan na {text["date"]}.', f'As of {text["date"]}.']))
    return page('\n'.join(out))


def delete_page(values):
    version = re.search(r'YD_PROGRESS_VERSION\s*=\s*(\d+)', '\n'.join(p.read_text(encoding='utf8') for p in (R / 'src').glob('*.js')))[1]
    mail = filled('{email}', values)
    body = SWITCH + both('h1', ['Usuń konto - Gloomheart: Dungeon Roguelike', 'Delete your account - Gloomheart: Dungeon Roguelike']) + both('p', [
        'Tu usuniesz z serwera zapis w chmurze, jego poprzednie wersje, listę znajomych i zaproszenia. Na serwerze zostanie pusty wpis z nickiem, który usuniemy na prośbę wysłaną e-mailem. Gra na Twoim urządzeniu zostanie. Usuniesz ją w ustawieniach przyciskiem „Wyczyść zapis” albo odinstalowując aplikację.',
        'This page deletes your cloud save, its previous versions, your friends and requests from the server. An empty entry with your nickname stays there until you ask us by e-mail to remove it. The game on your device stays. Remove it with “Clear save” in Settings or by uninstalling the app.'])
    body += '<form id="form"><label for="tag">' + both('span', ['Pełny tag zapisu, np. Mrok#0042', 'Full save tag, e.g. Shade#0042']) + \
        '<input type="text" id="tag" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="520"></label>' + \
        '<label class="check"><input type="checkbox" id="sure"><span>' + both('span', ['To mój tag. Wiem, że usunięcia nie można cofnąć.', 'This is my tag. I know this cannot be undone.']) + '</span></label>' + \
        '<button id="go" disabled>' + both('span', ['Usuń konto', 'Delete account']) + '</button><p id="status" role="status"></p></form>'
    body += both('h2', ['Nie pamiętasz tagu albo chcesz usunąć raporty z gier?', 'Forgot your tag, or want your playtest reports deleted?']) + both('p', [
        f'Napisz na {mail}. Podaj nick, jeśli chodzi o konto. Jeśli chodzi o raporty, podaj ich numery: w grze otwórz Ustawienia, Dane, Informacja o danych i wybierz „Kopiuj numery raportów”.',
        f'Write to {mail}. For an account, give your nickname. For reports, give their numbers: in the game open Settings, Data, Data and privacy and select “Copy report numbers”.'])
    body += '<nav>' + both('a', ['Polityka prywatności', 'Privacy policy'], ' href="prywatnosc.html"') + '</nav>'
    script = (R / 'src' / 'erase.js').read_text(encoding='utf8') + f"""
const $=id=>document.getElementById(id),say=(pl,en,cls='')=>{{$('status').className=cls;$('status').textContent=document.documentElement.lang==='pl'?pl:en}};
const op=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
async function request(message){{
  const response=await fetch('{SYNC}',{{method:'POST',headers:{{'Content-Type':'text/plain;charset=UTF-8'}},body:JSON.stringify(message),
    signal:AbortSignal.timeout(20000),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'}});
  const r=await response.json();
  if(!response.ok||!r.ok)throw Error(r.error||'network');
  return r;
}}
const ready=()=>{{$('go').disabled=!$('sure').checked||!$('tag').value.trim()}};
$('tag').oninput=$('sure').onchange=ready;
$('form').onsubmit=async e=>{{
  e.preventDefault();
  const tag=$('tag').value.trim().normalize('NFC');
  if(!/^[^#]+#\\d{{4}}$/.test(tag))return say('Wpisz cały tag razem z # i czterema cyframi.','Enter the whole tag with # and four digits.','bad');
  for(const id of ['go','tag','sure'])$(id).disabled=true;
  say('Usuwanie z serwera…','Deleting from the server…');
  let begun=false;
  try{{
    const {{tag:known}}=await request({{action:'head',tag}});
    const {{state,left}}=await ydEraseAccount(request,known||tag,op,{version},()=>{{begun=true}});
    if(state!=='emptied')say('Konta nie ma już na serwerze.','The account is no longer on the server.','good');
    else say('Serwer nie ma już Twoich postępów ani ich poprzednich wersji. Został pusty wpis z nickiem'+(left?' i część znajomych':'')+'. Żeby usunąć i to, napisz na {values["email"]}.',
      'The server no longer has your progress or its previous versions. An empty entry with your nickname'+(left?' and some friends':'')+' is left. To remove it too, write to {values["email"]}.','good');
    $('tag').value='';$('sure').checked=false;
  }}catch(e){{
    if(e.message==='not_found'&&!begun)say('Nie ma takiego konta. Sprawdź tag.','No such account. Check the tag.','bad');
    else if(e.message==='limited')say('Za dużo prób. Spróbuj ponownie za kilka minut.','Too many attempts. Try again in a few minutes.','bad');
    else say(begun?'Nie dokończono usuwania. Spróbuj ponownie.':'Brak połączenia z serwerem. Nic nie usunięto.',begun?'Deletion is not finished. Try again.':'Could not reach the server. Nothing was deleted.','bad');
  }}finally{{for(const id of ['tag','sure'])$(id).disabled=false;ready()}}
}};
"""
    return page(body, script, SYNC)


def build(folder, values):
    folder.mkdir(exist_ok=True)
    (folder / PAGES[0]).write_text(privacy_page(values), encoding='utf8')
    (folder / PAGES[1]).write_text(delete_page(values), encoding='utf8')


def check():
    """Stop a release without the contact or with pages older than the texts."""
    if missing():
        raise SystemExit('legal/contact.json has no ' + ' or '.join(missing()))
    values = fields()
    for name, make in zip(PAGES, (privacy_page, delete_page)):
        path = R / name
        if not path.exists() or path.read_text(encoding='utf8') != make(values):
            raise SystemExit(f'{name} is missing or old. Run python legal_pages.py')


if __name__ == '__main__':
    if '--preview' in sys.argv:
        build(R / 'dist', {**fields(), 'controller': 'Jan Przykład', 'email': 'kontakt@example.com'})
        print('Preview in dist/')
    else:
        if missing():
            raise SystemExit('Fill in ' + ' and '.join(missing()) + ' in legal/contact.json first')
        build(R, fields())
        print('Built', *PAGES)
