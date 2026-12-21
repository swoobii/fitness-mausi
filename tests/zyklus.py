"""Test Zyklus 2.0: Schätzung aus mehreren Zeichen, Vorhersage, Vorschläge, Kalender, Eintragen.
Ausführen: python3 tests/zyklus.py (Chrome/Playwright wie bei sim.py)"""
import os, asyncio, subprocess, time, json, random, datetime as dt
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8768
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{PORT}/'
CLOCK = """(()=>{const k='__now';const O=Date;const now=()=>+(localStorage.getItem(k)||O.now());
class D extends O{constructor(...a){super(...(a.length?a:[now()]))}static now(){return now()}};window.Date=D;})()"""
R = {'pass': [], 'fail': [], 'errors': []}
def ok(n, c, info=''): (R['pass'] if c else R['fail']).append(n + ('' if c else f'  [{info}]'))
TODAY = dt.date(2027, 3, 10)
iso = lambda d: d.isoformat()

def scenario(kind):
    """kind: temp (Temperatur), schleim (klarer Schleim), plain (nur Markierungen), none (nichts eingerichtet)"""
    random.seed(7)
    st = [TODAY - dt.timedelta(days=x) for x in (88, 59, 30, 3)] if kind != 'late' else [TODAY - dt.timedelta(days=x) for x in (95, 66, 37)]
    if kind == 'none': return {'onb': 1}
    day, cyc = {}, {}
    for i in range(100, -1, -1):
        d = TODAY - dt.timedelta(days=i)
        s0 = max([s for s in st if s <= d], default=None)
        pms = any(0 < (s - d).days <= 5 for s in st[1:])
        day[iso(d)] = {'chk': {'mood': 2 if pms else random.choice([3, 4, 4, 5]), 'energy': 2 if pms else random.choice([3, 4, 5]), 'body': ['brust', 'hunger'] if pms else [], 'sleepH': 7}}
    cur = st[-1]
    if kind == 'temp':
        st = st[:-1]; cur = st[-1]  # laufender Zyklus seit 30 Tagen? nein: nimm Zyklus seit 18 Tagen
    return {'onb': 1, 'set': {'cycStarts': [iso(s) for s in st]}, 'day': day, 'cyc': cyc}

async def page(b, S, t=TODAY, h=9):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(CLOCK)
    pg = await ctx.new_page(); pg.set_default_timeout(6000)
    pg.on('pageerror', lambda e: R['errors'].append(str(e)))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(URL)
    ts = int(dt.datetime(t.year, t.month, t.day, h).timestamp() * 1000)
    await pg.evaluate("([s,ts])=>{localStorage.setItem('sarah-v1',s);localStorage.setItem('__now',ts)}", [json.dumps(S), str(ts)])
    await pg.goto(URL + '#balance'); await pg.reload(); await pg.wait_for_timeout(200)
    return ctx, pg

F = lambda pg, e: pg.evaluate(f"(()=>{{const F=window.__fit,S=F.S;return {e}}})()")

async def main():
    async with async_playwright() as p:
        exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        b = await p.chromium.launch(**({'executable_path': exe} if exe else {}), args=['--no-sandbox'])
        # 1) Einrichten ohne Daten
        ctx, pg = await page(b, scenario('none'))
        ok('Einrichtung: drei Einstiege', await pg.locator('[data-cycfirst]').count() == 3)
        await pg.click('[data-cycfirst="pms"]')
        ok('Einrichtung „sensible Tage“: Datum 3 Tage zurück vorgeschlagen', await pg.input_value('#cycD') == iso(TODAY - dt.timedelta(days=3)))
        await pg.click('#cycSet')
        ok('Eingerichtet: Tag 4', await F(pg, f"F.cycInfo('{iso(TODAY)}').day") == 4)
        ok('Kalender erscheint', await pg.locator('#cycCal [data-calday]').count() >= 28)
        await ctx.close()
        # 2) Drei gleichmäßige Zyklen + sensible Tage → Länge 29, sensible Tage ~5, Vorhersage
        S = scenario('plain'); ctx, pg = await page(b, S)
        st = await F(pg, 'F.cycStats()')
        ok('Länge aus Markierungen (29, 29, 27 → 28)', st['L'] == 28 and st['min'] == 27 and st['max'] == 29, st)
        ok('Sensible Tage gelernt (5 vor Neustart)', st['pl'] == 5 and st['plLearned'] >= 2, st)
        ci = await F(pg, f"F.cycInfo('{iso(TODAY)}')")
        ok('Heute Tag 4, ruhige Phase', ci['day'] == 4 and ci['ph'] == 'ruhig', ci)
        ok('Sicherheit mindestens mittel', ci['conf'] in ('mittel', 'gut'), ci['conf'])
        fc = await F(pg, f"F.cycForecast('{iso(TODAY)}')")
        ok('Ausblick: alle Phasen in Reihenfolge', [x['ph'] for x in fc][:4] == ['follikel', 'eisprung', 'luteal', 'spaet'], fc)
        sp = [x for x in fc if x['ph'] == 'spaet'][0]['d']
        ok('Sensible Tage 5 Tage vor nächstem Neustart', sp == iso(TODAY - dt.timedelta(days=3) + dt.timedelta(days=28 - 5)), sp)
        ok('Profil: Stimmung je Phase sichtbar', 'Stimmung und Energie je Phase' in await pg.inner_text('#cycPattern'))
        ok('Sensible Tage: niedrigste Stimmung erkannt', 'Sensible Tage</b> ist deine' in await pg.inner_html('#cycPattern'))
        # Phase stimmt in vergangenen Zyklen mit den sensiblen Tagen überein
        ok('Vergangene sensible Tage richtig eingeordnet', await F(pg, f"F.cycInfo('{iso(TODAY - dt.timedelta(days=6))}').ph") == 'spaet')
        # Zeichen über Kalender eintragen: Schmierblutung → kein Vorschlag (erst Tag 4)
        await pg.click(f'#cycCal [data-calday="{iso(TODAY)}"]')
        await pg.click('#cdSp [data-v="1"]'); await pg.click('#cdCm [data-v="cr"]'); await pg.fill('#cdT', '36,48'); await pg.click('#cdOk')
        lg = await F(pg, f"S.cyc['{iso(TODAY)}']")
        ok('Kalender-Eintrag gespeichert (mit Komma)', lg == {'sp': 1, 'cm': 'cr', 'bbt': 36.48}, lg)
        ok('Kein Neustart-Vorschlag kurz nach Tag 1', await F(pg, f"F.cycSuggest('{iso(TODAY)}')") is None)
        await pg.click('[data-cycshare]')
        ok('Umfeld informieren: Text passend zur Phase', 'ruhigeren Phase' in await pg.input_value('#shTx'))
        await ctx.close()
        # 3) Temperatur: Anstieg ab Zyklustag 15 → Eisprung Tag 14, Länge = 14 + 13
        S = scenario('plain'); cs = S['set']['cycStarts'][:-1]; S['set']['cycStarts'] = cs
        cur = dt.date.fromisoformat(cs[-1])  # vor 30 Tagen → wir setzen heute = cur + 17
        t2 = cur + dt.timedelta(days=17); S['cyc'] = {}
        for i in range(0, 18):
            d = cur + dt.timedelta(days=i); S['cyc'][iso(d)] = {'bbt': round(36.40 + (0.05 if i % 3 == 0 else 0) + (0.3 if i >= 14 else 0), 2)}
        for k in list(S['day']):
            if k > iso(t2): del S['day'][k]
        ctx, pg = await page(b, S, t2)
        ci = await F(pg, f"F.cycInfo('{iso(t2)}')")
        ok('Temperatur: Eisprung an Tag 14 erkannt', ci['ov'] and ci['ov']['src'] == 'temp' and ci['ov']['day'] == 14, ci)
        ok('Temperatur: Zweite Hälfte, Länge 27, gute Schätzung', ci['ph'] == 'luteal' and ci['L'] == 27 and ci['conf'] == 'gut', ci)
        ok('Temperaturkurve sichtbar', await pg.locator('#cycPattern svg.bbt polyline').count() == 1)
        fc = await F(pg, f"F.cycForecast('{iso(t2)}')")
        ok('Nach Eisprung: Vorhersage bis in den nächsten Zyklus', [x['ph'] for x in fc][:3] == ['spaet', 'ruhig', 'follikel'], fc)
        await ctx.close()
        # 4) Klarer Schleim ohne Temperatur
        S = scenario('plain'); cs = S['set']['cycStarts'][:-1]; S['set']['cycStarts'] = cs; cur = dt.date.fromisoformat(cs[-1]); t3 = cur + dt.timedelta(days=19)
        S['cyc'] = {iso(cur + dt.timedelta(days=i)): {'cm': 'kl'} for i in (11, 12)}
        for k in list(S['day']):
            if k > iso(t3): del S['day'][k]
        ctx, pg = await page(b, S, t3)
        ci = await F(pg, f"F.cycInfo('{iso(t3)}')")
        ok('Schleim: Eisprung am Höhepunkt (Tag 13)', ci['ov'] and ci['ov']['src'] == 'schleim' and ci['ov']['day'] == 13, ci)
        await ctx.close()
        # 5) Schmierblutung nach Tag 16 → Vorschlag Neustart, Annehmen setzt Tag 1
        S = scenario('plain'); cs = S['set']['cycStarts'][:-1]; S['set']['cycStarts'] = cs; cur = dt.date.fromisoformat(cs[-1]); t4 = cur + dt.timedelta(days=28)
        S['cyc'] = {iso(t4 - dt.timedelta(days=1)): {'sp': 1}, iso(t4): {'sp': 1}}
        for k in list(S['day']):
            if k > iso(t4): del S['day'][k]
        ctx, pg = await page(b, S, t4, 8)
        sg = await F(pg, f"F.cycSuggest('{iso(t4)}')")
        ok('Schmierblutung: Neustart-Vorschlag ab erstem Tag', sg and sg['k'] == 'sp' and sg['d'] == iso(t4 - dt.timedelta(days=1)), sg)
        await pg.goto(URL + '#heute'); await pg.wait_for_timeout(150)
        ok('Vorschlag auch auf „Heute“', await pg.locator('#cycMini [data-cycstart]').count() == 1)
        await pg.click('#cycMini [data-cycstart]'); await pg.wait_for_timeout(100)
        ok('Angenommen: Tag 2', await F(pg, f"F.cycInfo('{iso(t4)}').day") == 2)
        # Check-in mit Zyklus-Zeichen
        await pg.click('#steps [data-checkin]')
        await pg.click('#ciE [data-v="3"]'); await pg.click('#ciM [data-v="3"]')
        await pg.locator('#sheetHost details summary').first.click()
        await pg.click('#ciLib [data-v="3"]'); await pg.fill('#ciT', '36,3'); await pg.click('#ciOk')
        lg = await F(pg, f"S.cyc['{iso(t4)}']")
        ok('Check-in speichert Zyklus-Zeichen', lg.get('lib') == 3 and lg.get('bbt') == 36.3 and lg.get('sp') == 1, lg)
        await ctx.close()
        # 6) Ohne Markierung länger als sonst → Hinweis, Phasen laufen vorhergesagt weiter
        S = scenario('plain'); cs = S['set']['cycStarts'][:-1]; S['set']['cycStarts'] = cs; cur = dt.date.fromisoformat(cs[-1]); t5 = cur + dt.timedelta(days=31)
        for k in list(S['day']):
            if k > iso(t5): del S['day'][k]
        for k in list(S['day']):
            if k >= iso(t5 - dt.timedelta(days=4)): S['day'][k]['chk'] = {'mood': 4, 'energy': 4, 'body': [], 'sleepH': 7}
        ctx, pg = await page(b, S, t5)
        ci = await F(pg, f"F.cycInfo('{iso(t5)}')")
        ok('Länger als sonst: fortgeschrieben, Tag 3', ci['pred'] and ci['day'] == 3, ci)
        sg = await F(pg, f"F.cycSuggest('{iso(t5)}')")
        ok('Länger als sonst: Nachfrage', sg and sg['k'] == 'late', sg)
        await pg.click('#cycCard [data-cycno]')
        ok('„Nein“ blendet den Vorschlag für heute aus', await F(pg, f"F.cycSuggest('{iso(t5)}')") is None)
        # Invarianten
        for v in ['heute', 'balance']:
            await pg.goto(URL + '#' + v); await pg.wait_for_timeout(100)
            bad = await pg.evaluate("()=>{const t=document.querySelector('main:not(.hide)').innerText;return ['undefined','NaN','[object'].filter(w=>t.includes(w)).concat(document.documentElement.scrollWidth>window.innerWidth+1?['Überlauf']:[])}")
            ok(f'Keine kaputten Texte/Überlauf ({v})', not bad, bad)
        await pg.set_viewport_size({'width': 320, 'height': 640}); await pg.goto(URL + '#balance'); await pg.wait_for_timeout(100)
        ok('Kalender passt auf 320 px', await pg.evaluate("document.documentElement.scrollWidth<=321"))
        await ctx.close(); await b.close()

try: asyncio.run(main())
finally: srv.kill()
print(f"Zyklus: Bestanden {len(R['pass'])} · Fehlgeschlagen {len(R['fail'])} · JS-Fehler {len(R['errors'])}")
for f in R['fail']: print('FAIL', f)
for e in R['errors'][:10]: print('JS  ', e)
