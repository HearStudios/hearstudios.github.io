"""Google Play helper, run by .github/workflows/play.yml. Commands: status | listing | promote FROM TO"""
import glob, json, os, re, sys
from google.oauth2 import service_account
from google.auth.transport.requests import AuthorizedSession
API, PKG = 'https://androidpublisher.googleapis.com', 'com.hearstudio.beatrush'
LANG = {'it': 'it-IT', 'en': 'en-US', 'es': 'es-ES', 'fr': 'fr-FR', 'de': 'de-DE'}
STORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'store')
s = AuthorizedSession(service_account.Credentials.from_service_account_info(json.loads(os.environ['PLAY']), scopes=['https://www.googleapis.com/auth/androidpublisher']))
def say(m, kind='notice'): print(f'::{kind}::{m}')
def call(method, path, **k):
    r = s.request(method, API + path, timeout=120, **k)
    if not r.ok:
        e = r.json().get('error', {}) if 'json' in r.headers.get('content-type', '') else {}
        say(f"{method} {path.split('/edits')[-1]}: {r.status_code} {e.get('message', '')}", 'error'); sys.exit(1)
    return r.json() if r.content else {}
APP = f'/androidpublisher/v3/applications/{PKG}/edits'
E = APP + '/' + call('POST', APP, json={})['id']
def status():
    say('Default language: ' + str(call('GET', E + '/details').get('defaultLanguage')))
    for l in call('GET', E + '/listings').get('listings', []):
        n = {k: len(call('GET', f"{E}/listings/{l['language']}/{k}").get('images', [])) for k in ('icon', 'featureGraphic', 'phoneScreenshots')}
        say(f"Listing {l['language']}: {l.get('title')} | short {len(l.get('shortDescription', ''))} | full {len(l.get('fullDescription', ''))} | {n}")
    for t in call('GET', E + '/tracks').get('tracks', []):
        say(f"Track {t['track']}: " + (', '.join(f"{x.get('versionCodes', [])} {x['status']}" for x in t.get('releases', [])) or 'empty'))
def commit():
    r = s.post(API + E + ':commit')
    if r.status_code == 400 and 'changesNotSentForReview' in r.text:
        r = s.post(API + E + ':commit?changesNotSentForReview=true'); say('Saved in Play Console, still to be sent for review by hand')
    if not r.ok: say('commit: ' + r.json().get('error', {}).get('message', str(r.status_code)), 'error'); sys.exit(1)
    say('Saved on Google Play')
def listing():
    """Adds the languages that are missing. Never touches a language that already has a listing."""
    have = {l['language'] for l in call('GET', E + '/listings').get('listings', [])}; added = []
    for k, lang in LANG.items():
        if any(h.split('-')[0] == k for h in have): say(f'{lang}: already there, left alone'); continue
        p = re.split(r'^(TITLE|SHORT DESCRIPTION|FULL DESCRIPTION)\n', open(f'{STORE}/listing-{k}.txt', encoding='utf-8').read(), flags=re.M)
        d = {p[i]: p[i + 1].strip() for i in range(1, len(p), 2)}
        call('PUT', f'{E}/listings/{lang}', json={'language': lang, 'title': d['TITLE'], 'shortDescription': d['SHORT DESCRIPTION'], 'fullDescription': d['FULL DESCRIPTION']})
        up = lambda kind, f, mime: call('POST', f'/upload{E}/listings/{lang}/{kind}?uploadType=media', data=open(f, 'rb').read(), headers={'Content-Type': mime})
        up('icon', f'{STORE}/icon-512.png', 'image/png'); up('featureGraphic', f'{STORE}/feature-1024x500.png', 'image/png')
        for f in sorted(glob.glob(f'{STORE}/screenshots/{k}-*.jpg')): up('phoneScreenshots', f, 'image/jpeg')
        added.append(lang)
    if added: say('Adding ' + ', '.join(added)); commit()
def promote(a, b):
    """Puts the exact build of one test track on another one."""
    assert b != 'production', 'production is released by hand'
    r = [x for x in call('GET', f'{E}/tracks/{a}').get('releases', []) if x['status'] == 'completed'][0]
    call('PUT', f'{E}/tracks/{b}', json={'track': b, 'releases': [{'name': r.get('name'), 'versionCodes': r['versionCodes'], 'status': 'completed', 'releaseNotes': r.get('releaseNotes', [])}]})
    say(f"{r['versionCodes']}: {a} -> {b}"); commit()
{'status': status, 'listing': listing, 'promote': promote}[sys.argv[1]](*sys.argv[2:])
if sys.argv[1] == 'status': s.delete(API + E)
