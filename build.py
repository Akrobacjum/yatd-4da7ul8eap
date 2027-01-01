"""Offline release builder. python build.py [--demo | --web | --android | --desktop] [--rc=N]"""
import base64, json,sys,re
from pathlib import Path
R=Path(__file__).resolve().parent
src=R/'src'
def data(name,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((R/'assets'/name).read_bytes()).decode()
def read(name):
    p=src/name
    return p.read_text(encoding='utf8')
demo='--demo' in sys.argv
android='--android' in sys.argv
desktop='--desktop' in sys.argv
if sum([desktop,android,demo,'--web' in sys.argv])>1:
    raise SystemExit('Choose one of --web, --demo, --android or --desktop')
fonts=''
for family,weight,name in [('Alegreya Sans','400','alegreyasans-AlegreyaSans-Regular.ttf'),('Alegreya Sans','700','alegreyasans-AlegreyaSans-Bold.ttf'),('Grenze Gotisch','100 900','GrenzeGotisch.ttf'),('Jersey 10','400','jersey10-Jersey10-Regular.ttf')]:
    fonts+="@font-face{font-family:'%s';font-weight:%s;src:url(%s) format('truetype');font-display:swap}\n"%(family,weight,data(name,'font/ttf'))
html='''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#05070d"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; connect-src 'none'; frame-src 'self' blob: data:; base-uri 'none'"><style>html,body{margin:0;padding:0}'''+fonts+'</style>'+read('p0_head.html')+'<style>'+read('office.css')+read('onboarding.css')+read('tech.css')+read('release.css').replace('KEYART_URL',data('plate.webp','image/webp'))+read('shop.css')+read('drag.css')+read('summary.css')+read('wave_preview.css')+read('vault.css')+read('album.css')+read('finale.css')+read('raid_map.css')+read('advice.css')+read('profile.css')+read('cloud.css')+read('survey.css')+read('friends.css')+read('settings.css')+read('pages.css')+read('legal.css')+read('theme.css')+read('hero_sheet.css')+'</style></head><body>'
body=read('p0b_body.html')
js='''window.YATD_LANG_DEFAULT=window.YATD_LANG_DEFAULT||(/^pl/i.test(navigator.language)?'pl':'en');
window.YD={mode:'auto',demo:%s};
'''%json.dumps(demo)
# A private candidate uses the same save and release version as the target.
rc=next((x[5:] for x in sys.argv[1:] if x.startswith('--rc=')),None)
if rc is not None:
    if not re.fullmatch('[1-9][0-9]?',rc): raise SystemExit('Use --rc=N with N between 1 and 99')
    js+='window.YD.rc='+rc+';\n'
if android:js+='window.YD.androidReports=true;\n'
if desktop:js+='window.YD.desktopReports=true;\n'
js+='\n'.join(read(name) for name in ['p1_config.js','p1e_en.js','p2_state_map.js','p3_flow.js','p4_traps.js','p5_ai.js','score.js','p6_loop.js','p7_draw.js','wounds.js','pixel_world.js','pixel_pen.js','sculpt.js','loot_solids.js','p7c_art.js','pages.js','pixel_ui.js','p8a_icons.js','finale_art.js','finale.js','p8b_ui.js'])
# Register the expansion before building the lookup table and localising cards.
catalogue='\n'.join(read('cards_'+name+'.js') for name in ['expansion','fear','beasts','craft','heart','fresh','react','deep','story'])
marker='  const UPG = Object.fromEntries('
assert js.count(marker)==1
js=js.replace(marker,catalogue+'\n'+marker)
modules='\n'.join(read(x) for x in [
    'p9_meta.js','p9_combat.js','effects.js','p9_suspend.js','raid_digging.js','rooms.js','furniture.js','heartroom.js',
    'level_art.js','trap_thumbs.js','monster_levels.js','hero_levels.js','action_art.js','new_monsters.js','boss_looks.js','characters.js','model_forge.js','new_models.js','traps_art.js','surface.js','spells.js','effect_style.js','unit_rings.js','new_play.js','new_items.js','trap_models.js','false_wall.js','new_rooms.js','new_icons.js','office_mesh.js','office_models.js','office_door.js','office.js','profile_art.js','profile.js','career.js','contracts.js','guild.js','memory.js','meta_store.js','heritage.js','service.js','vault.js','album.js','daily.js','roam.js',
    'title.js','reports.js','tech.js','card_art.js','card_fit.js','hand.js','drag.js','encounters.js','alarms.js','pursuit.js','wave_preview.js','raid_map.js','omens.js','bosses.js','depths.js','advice_text.js','advice.js','run_history.js','traits_text.js','telemetry.js','onboarding.js','legal.js','nicks.js','erase.js','survey.js','early_notes.js','welcome.js','mechanics.js','cloud_snapshot.js','cloud.js','friends.js','reset.js','release.js','hero_sheet.js','director.js','company_lines.js','company.js','company_echoes.js','den_lines.js','combat_lines.js','den.js','combat_talk.js','watch.js','gestures.js','orders.js','missions.js','story_effects.js','world_lines.js','world.js','sites_more.js','company_tactics.js','office_lines.js','office_life.js','class_lines.js','classes.js','chronicle.js','repertoire.js','temperament.js','wish_lines.js','den_voice.js'])
if not demo and '--no-archive' not in sys.argv:
    modules+='\n'+read('archive.js')
    if '--pack-archive' in sys.argv and '--web' not in sys.argv:
        from archive_offline import archive_bundle
        modules+='\n'+archive_bundle(R/'archiwum')
if desktop or android or '--web' in sys.argv: modules+='\n'+read('playtest.js')
sync_url='https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1'
modules=modules.replace('CLOUD_ENDPOINT_URL','' if demo else sync_url)
from legal_pages import fields,missing,privacy
modules=modules.replace('PRIVACY_JSON',json.dumps(privacy(),ensure_ascii=False)).replace('PRIVACY_FIELDS',json.dumps(fields(),ensure_ascii=False))
if missing():print('Warning: legal/contact.json has no '+' or '.join(missing())+'. Do not publish this build.')
modules=modules.replace('WELCOME_ART_URL',data('welcome.webp','image/webp'))
marker='  // An example dungeon sits behind'
assert marker in js
js=js.replace(marker,modules+'\n'+marker)
# Apply platform permissions only to the top-level head. The archive's
# nested offline document must keep its own, stricter network policy.
out=R/('demo.html' if demo else 'index.html')
if '--web' in sys.argv:
    if demo: raise SystemExit('Choose either --web or --demo')
    out=R/'web.html'
    html=html.replace("connect-src 'none'", "connect-src 'self' https://script.google.com https://script.googleusercontent.com")
    html=html.replace('</head>',"""<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-512.png"><script>if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});</script></head>""").replace("default-src 'none';","default-src 'none'; worker-src 'self'; manifest-src 'self';").replace("img-src data:","img-src 'self' data:")
if android or desktop:
    out=R/('android.html' if android else 'desktop.html')
    html=html.replace("connect-src 'none'", 'connect-src '+sync_url+' https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json https://script.google.com/macros/s/ https://script.googleusercontent.com')
if not demo:
    html=html.replace("connect-src 'none'", 'connect-src '+sync_url).replace("connect-src 'self' ","connect-src 'self' "+sync_url+' ')
html+=body+js+'<!--'+''.join(p.read_text(encoding='utf8').replace('--','- -') for p in sorted((R/'assets').glob('*OFL.txt')))+'--></body></html>'
out.write_bytes(html.encode('utf8'))
(R/'dist').mkdir(exist_ok=True)
(R/'dist'/'check.js').write_text(html.split('<script>')[-1].split('</script>')[0],encoding='utf8')
print('Built',out.name,out.stat().st_size)
