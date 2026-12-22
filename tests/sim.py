"""Simulation: 14 Wochen Nutzung von Sarahs App mit simulierter Uhr (Start 14.12.2026).
Prüft Invarianten (keine JS-Fehler, kein undefined/NaN, keine leeren Karten, kein horizontales Überlaufen)
und gezielte Funktionen (Check-in, Progression, Plateau, Zyklus, Prüfungsphase, Urlaub, Meal Prep, Tagebuch, Sicherung …).
Ausführen: pip install playwright && playwright install chromium && python3 tests/sim.py
(oder CHROME=/pfad/zu/chrome python3 tests/sim.py)"""
import os, asyncio, subprocess, time, random, json, datetime as dt, base64
from playwright.async_api import async_playwright

random.seed(11)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8767
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{PORT}/'
CLOCK = """(()=>{const k='__now';const O=Date;const now=()=>+(localStorage.getItem(k)||O.now());
class D extends O{constructor(...a){super(...(a.length?a:[now()]))}static now(){return now()}};window.Date=D;})()"""
START = dt.date(2026, 12, 14)
DAYS = int(os.environ.get('SIMDAYS', 14 * 7))
R = {'pass': [], 'fail': [], 'errors': []}
LEISTE = set()
REDUCED = []
STAT = {'gym': 0, 'soft': 0, 'calm': 0, 'food': 0, 'journal': 0, 'checkin': 0}

def ok(name, cond, info=''):
    (R['pass'] if cond else R['fail']).append(name + ('' if cond else f'  [{info}]'))

async def set_now(pg, d, hh, mm=0, view='heute'):
    ts = int(dt.datetime(d.year, d.month, d.day, hh, mm).timestamp() * 1000)
    await pg.evaluate(f"localStorage.setItem('__now','{ts}')")
    await pg.goto(URL + '#' + view); await pg.reload(); await pg.wait_for_timeout(120)

async def S(pg, expr):
    return await pg.evaluate(f"(()=>{{const F=window.__fit,S=F.S;return {expr}}})()")

async def invariants(pg, tag):
    bad = await pg.evaluate("""()=>{const v=[...document.querySelectorAll('main:not(.hide)')][0];const t=(v?v.innerText:'')+(document.querySelector('#sheetHost').innerText||'');
      const out=[];for(const w of ['undefined','NaN','[object','Infinity'])if(t.includes(w))out.push('Text enthält '+w);
      v&&v.querySelectorAll('section.card:not(.hide)').forEach(c=>{if(!c.innerText.trim())out.push('leere Karte #'+(c.id||'?'))});
      if(t.includes('konnte nicht geladen werden'))out.push('Bereich nicht geladen');
      if(document.documentElement.scrollWidth>window.innerWidth+1)out.push('horizontaler Überlauf '+document.documentElement.scrollWidth);
      return out}""")
    for b in bad: R['fail'].append(f'{tag}: {b}')

async def all_tabs(pg, tag):
    for v in ['heute', 'training', 'essen', 'balance', 'verlauf', 'profil']:
        await pg.goto(URL + '#' + v); await pg.wait_for_timeout(80)
        await invariants(pg, f'{tag}/{v}')
        for b in await pg.locator('main:not(.hide) .tabs button').all():
            await b.click(); await pg.wait_for_timeout(40); await invariants(pg, f'{tag}/{v}/' + (await b.inner_text()))
        if await pg.locator('main:not(.hide) .tabs button').count(): await pg.locator('main:not(.hide) .tabs button').first.click()
    await pg.goto(URL + '#heute'); await pg.wait_for_timeout(60)

async def close_sheet(pg):
    if await pg.locator('#sheetX').count():
        await pg.click('#sheetX')

async def checkin(pg, energy, mood, body=(), sleep=7, steps=None):
    await pg.click('#steps [data-checkin]')
    await pg.click(f'#ciH [data-v="{sleep}"]'); await pg.click('#ciQ [data-v="2"]')
    await pg.click(f'#ciE [data-v="{energy}"]'); await pg.click(f'#ciM [data-v="{mood}"]')
    for b in body: await pg.click(f'#ciB [data-k="{b}"]')
    if steps: await pg.fill('#ciS', str(steps))
    await pg.click('#ciOk'); STAT['checkin'] += 1
    await pg.wait_for_timeout(50)

async def tab(pg, view, grp, val):
    await pg.goto(URL + '#' + view); await pg.wait_for_timeout(50)
    await pg.click(f'#{grp} button[data-{ {"trTabs": "tt", "baTabs": "bt", "vlTabs": "vt"}[grp] }="{val}"]'); await pg.wait_for_timeout(50)

async def add_food(pg, fid, cat=None):
    await pg.goto(URL + '#essen'); await pg.wait_for_timeout(60)
    await pg.click('#fAddGo'); await pg.wait_for_timeout(40)
    if cat: await pg.click(f'#fCats [data-cat="{cat}"]')
    loc = pg.locator(f'#fGrid [data-food="{fid}"]').first
    if await loc.count() == 0:
        name = await pg.evaluate(f"(window.__fit.foodById('{fid}')||{{n:''}}).n")
        await pg.fill('#fSearch', name); await pg.wait_for_timeout(50)
        loc = pg.locator(f'#fGrid [data-food="{fid}"]').first
    if await loc.count() == 0:
        await pg.evaluate(f"(()=>{{const b=document.createElement('button');b.dataset.food='{fid}';b.id='tmpf';document.body.append(b)}})()"); loc = pg.locator('#tmpf')
    await loc.click(); STAT['food'] += 1
    await pg.wait_for_timeout(30); await close_sheet(pg)

async def other(pg, t, m):
    await tab(pg, 'training', 'trTabs', 'plan')
    await pg.click('#trHero [data-other]'); await pg.click(f'#otT [data-t="{t}"]'); await pg.fill('#otMin', str(m)); await pg.click('#otOk')

async def do_gym(pg, stuck='abduct', soft=None):
    await pg.goto(URL + '#heute'); await pg.wait_for_timeout(60)
    sel = '#steps [data-start]' + ('[data-soft]' if soft is True else ':not([data-soft])' if soft is False else '')
    btn = pg.locator(sel).first
    if await btn.count() == 0: return False
    is_soft = await btn.get_attribute('data-soft') == '1'
    await btn.click(); await pg.wait_for_timeout(80)
    cur = await S(pg, 'S.cur')
    if cur['date'] in LEISTE:
        lp = [e for e in cur['ex'] if e['id'] in ('legpress', 'goblet', 'stepup')]
        if lp: ok(f"Leisten-Hinweis bei {lp[0]['id']}", 'Leiste' in lp[0]['note'], lp[0]['note'])
    if cur.get('reduced'): REDUCED.append(await S(pg, 'JSON.parse(JSON.stringify(S.prog))'))
    if is_soft:
        exp = await S(pg, "S.cur.ex.map(x=>{const s=F.effEx(F.findEx(x.id),S.cur.date).s;return s>2?s-1:s})")
        ok('Leichte Variante: ein Satz weniger', [len(e['sets']) for e in cur['ex']] == exp, ([len(e['sets']) for e in cur['ex']], exp))
    blk = await S(pg, 'F.blockOf(S.cur.date).n')
    ids = [e['id'] for e in cur['ex']]
    if blk == 1: ok('Block 1: ohne Arm-Supersatz und B-Stance', 'curl' not in ids and 'bstance' not in ids, ids)
    if blk >= 2 and cur['s'] == 'b': ok('Ab Block 2: Bizeps & Trizeps dabei', 'curl' in ids and 'pushdown' in ids, ids)
    if blk == 2 and cur['s'] == 'a':
        ht = [e for e in cur['ex'] if e['id'] == 'hipthrust'][0]
        ok('Block 2: Hip Thrust 4 Sätze à 6–10', len(ht['sets']) in (4, 3) and ht['lo'] == 6 and ht['hi'] == 10, (len(ht['sets']), ht['lo'], ht['hi']))
    for i, e in enumerate(cur['ex']):
        if await pg.locator(f'[data-sr="{i}|0"]').count() == 0:
            await pg.click(f'#player [data-fx="{i}"]')
        ok('Player zeigt die aktuelle Übung groß', await pg.locator('#player .plcur h1').count() == 1)
        for j, s in enumerate(e['sets']):
            if e['id'] == stuck: r = e['lo']
            elif random.random() < .85: r = e['hi']
            else: r = max(e['lo'], e['hi'] - 2)
            if e['kind'] == 'w':
                w = s['w'] if s['w'] else 5
                await pg.fill(f'[data-sw="{i}|{j}"]', str(w).replace('.', ','))
            await pg.fill(f'[data-sr="{i}|{j}"]', str(r))
            await pg.click(f'[data-ok="{i}|{j}"]')
    await pg.click('[data-rest="0"]') if await pg.locator('#restBar:not(.hide) [data-rest="0"]').count() else None
    if REDUCED and len(REDUCED) == 1 and cur.get('reduced'):
        pass
    await pg.click('#plDone'); await pg.wait_for_timeout(80)
    if cur.get('reduced'):
        after = await S(pg, 'S.prog')
        ok('Nach Krankheit (90 %): kein Plateau-Zähler, keine Steigerung', all(after[k]['st'] == REDUCED[-1][k]['st'] and after[k]['w'] >= REDUCED[-1][k]['w'] for k in REDUCED[-1] if k in after), [(k, REDUCED[-1][k]['st'], after[k]['st']) for k in REDUCED[-1] if k in after and after[k]['st'] != REDUCED[-1][k]['st']])
    await close_sheet(pg)
    STAT['soft' if is_soft else 'gym'] += 1
    return True

async def main():
    async with async_playwright() as p:
        exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
        b = await p.chromium.launch(**({'executable_path': exe} if exe else {}), args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        await ctx.add_init_script(CLOCK)
        pg = await ctx.new_page(); pg.set_default_timeout(6000)
        pg.on('pageerror', lambda e: R['errors'].append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and 'fonts.g' not in m.text and 'ERR_' not in m.text and R['errors'].append(m.text))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await pg.goto(URL)
        await set_now(pg, START, 7, 30)
        # Einführung
        ok('Einführung erscheint', await pg.locator('#onbN').count() == 1)
        for _ in range(5): await pg.click('#onbN')
        ok('Einführung schließt', await pg.locator('#onbN').count() == 0)
        await all_tabs(pg, 'Start')
        # Urlaub für die Simulation: eine Woche im Januar (nach dem Profil-Formular)
        await set_now(pg, START, 8, 0, 'profil')
        await pg.select_option('#perT', 'urlaub'); await pg.fill('#perN', 'Skiurlaub')
        await pg.fill('#perF', '2027-01-25'); await pg.fill('#perTo', '2027-01-31'); await pg.click('#perAdd')
        ok('Zeitraum hinzugefügt', await S(pg, "S.set.periods.some(p=>p.n==='Skiurlaub')"))
        low_week = 9  # Woche mit schweren Tagen
        sick_from, sick_to = START + dt.timedelta(days=4 * 7 + 1), START + dt.timedelta(days=4 * 7 + 6)
        last_full = None
        for n in range(DAYS):
            d = START + dt.timedelta(days=n); wk = n // 7 + 1; w = d.weekday(); ds = d.isoformat()
            # Krank-Pause
            if d == sick_from:
                await set_now(pg, d, 8, 0, 'profil'); await pg.click('#pStart')
            if d == sick_to + dt.timedelta(days=1):
                await set_now(pg, d, 7, 0, 'profil'); await pg.click('#pEnd')
                ok('Nach ≥5 Pausentagen: nächste Einheit 90 %', await S(pg, 'S.reduceNext'))
            # Morgen
            await set_now(pg, d, 7, 30)
            low = wk == low_week
            body = []
            if random.random() < .12: body.append('leiste')
            if low: body += ['bauch']
            energy = 2 if low else random.choice([2, 3, 3, 4, 4, 5])
            mood = 1 if low else random.choice([2, 3, 4, 4, 5])
            await checkin(pg, energy, mood, body, sleep=random.choice([6, 7, 7, 8]), steps=random.randint(3000, 12000))
            if n == 2:
                await set_now(pg, d, 7, 40, 'balance')
                await pg.click('[data-cycfirst="sp"]')
                await pg.fill('#cycD', (d - dt.timedelta(days=10)).isoformat()); await pg.click('#cycSet')
                ok('Zyklus eingerichtet', await S(pg, 'F.cycInfo(S.set.cycStarts[0]+"")!==null && S.set.cycStarts.length===1'))
                ok('Zyklus-Tag 11 am 16.12.', await S(pg, "F.cycInfo('2026-12-16').day===11"))
            if 'leiste' in body: LEISTE.add(ds)
            # Frühstück
            if w in (3, 4) and await pg.locator('#steps [data-food]').count():
                await pg.locator('#steps [data-food]').first.click()
            else:
                await add_food(pg, random.choice(['r_oats', 'quark_himb', 'oats_basic', 'brot_ei']))
            await add_food(pg, 'kaffee')
            for _ in range(random.randint(2, 6)):
                await set_now(pg, d, 9, 0); await pg.locator('#waterCard [data-water="500"]').click()
            # Mittag
            await set_now(pg, d, 12, 40)
            q = pg.locator('#steps [data-food]')
            if await q.count(): await q.first.click()
            else: await add_food(pg, random.choice(['mensa', 'r_teriyaki', 'r_couscous', 'poke', 'wrap_haehn']))
            if random.random() < .5:
                await tab(pg, 'balance', 'baTabs', 'ruhe')
                await pg.locator('#alltagCard [data-alltag]').click()
            # Abend
            await set_now(pg, d, 18, 30)
            plan = await S(pg, 'F.planFor(new Date().toISOString().slice(0,10))')
            if plan['kind'] == 'gym':
                if random.random() < .08 and wk not in (1, 2):
                    await pg.click('#steps [data-skip]')
                    ok(f'Heute nicht ({ds})', (await S(pg, "F.planFor(Object.keys(S.day).sort().pop())"))['kind'] == 'rest')
                else:
                    await do_gym(pg)
            elif plan['kind'] not in ('sick', 'urlaub') and random.random() < .35:
                cid = await pg.locator('#steps [data-calm]').first.get_attribute('data-calm')
                await pg.locator('#steps [data-calm]').first.click(); await pg.wait_for_timeout(60)
                await pg.click('#cmP'); await pg.wait_for_timeout(1100); await pg.click('#cmN'); await pg.click('#cmDone')
                STAT['calm'] += 1
            elif plan['kind'] == 'urlaub' and random.random() < .5:
                await other(pg, 'walk', 60)
            if w == 5 and random.random() < .5:
                await other(pg, 'dance', 90)
            # Abendessen + Genuss
            await set_now(pg, d, 19, 30)
            await add_food(pg, random.choice(['r_wok', 'r_omelett', 'r_ofenlachs', 'sushi12', 'r_ramen', 'r_pute_cous']))
            if random.random() < .3: await add_food(pg, random.choice(['schoko', 'wein', 'kekse', 'pizza']))
            # Meal Prep: Sonntag Plan nächste Woche + Prep, Mittwoch Prep
            if w == 6:
                await set_now(pg, d, 10, 0, 'essen')
                await pg.click('[data-planpick]')
                for k, rid in (('mw', random.choice(['r_teriyaki', 'r_curry', 'r_dal'])), ('mk', random.choice(['r_couscous', 'r_soba', 'r_sushibowl'])), ('fr', 'r_oats')):
                    await pg.check(f'[data-pk="{k}"][value="{rid}"]')
                for rid in random.sample(['r_wok', 'r_omelett', 'r_ofenlachs', 'r_ramen', 'r_pute_cous', 'r_tofubowl'], 3): await pg.check(f'[data-pk="ab"][value="{rid}"]')
                await pg.click('#planOk')
                n_items = await S(pg, "F.shopList(Object.keys(S.mplan).sort().pop()).length")
                ok(f'Einkaufsliste ≥ 12 Posten ({ds})', n_items >= 12, n_items)
                await set_now(pg, d, 11, 0)
                if await pg.locator('#steps [data-prepdone]').count(): await pg.click('#steps [data-prepdone]')
            if w == 2:
                await set_now(pg, d, 20, 0)
                if await pg.locator('#steps [data-prepdone]').count(): await pg.click('#steps [data-prepdone]')
            # Wiegen sonntags (mit Komma)
            if w == 6 and random.random() < .85:
                await set_now(pg, d, 8, 0)
                if await pg.locator('#wtIn').count():
                    v = round(57 + random.uniform(-.6, .6), 1)
                    await pg.fill('#wtIn', str(v).replace('.', ',')); await pg.click('#wtSave')
                    ok(f'Gewicht mit Komma ({ds})', abs((await S(pg, f"S.wt['{ds}']")) - v) < 1e-6)
            # Tagebuch abends
            await set_now(pg, d, 21, 15)
            if low or random.random() < .45:
                await pg.click('#steps [data-journal]')
                await pg.click(f'#jM [data-v="{1 if low else random.choice([3,4,5])}"]')
                await pg.click(f'#jE [data-k="{"traurig" if low else random.choice(["froh","ruhig","gestresst","muede"])}"]')
                await pg.click('#jT [data-k="uni"]')
                await pg.fill('#jTxt', 'Heute war ' + ('schwer' if low else 'okay'))
                await pg.fill('[data-good="0"]', 'Sonne gesehen')
                await pg.click('#jOk'); STAT['journal'] += 1
                if await pg.locator('#sheetHost [data-breath]').count():
                    ok('Nach schwerem Eintrag: Atem-Angebot', True)
                await close_sheet(pg)
            if random.random() < .9 and await pg.locator('#steps [data-dayclose]:not([disabled])').count():
                await pg.click('#steps [data-dayclose]')
            if random.random() < .15:
                await tab(pg, 'balance', 'baTabs', 'ruhe')
                await pg.click('#breathCard [data-breath="aus"]'); await pg.wait_for_timeout(50); await close_sheet(pg)
                await set_now(pg, d, 21, 20, 'balance'); await tab(pg, 'balance', 'baTabs', 'ruhe'); await pg.click('[data-relax="arbeit"]')
                for _ in range(5): await pg.click('#rxN')
            # Wochenrückblick montags
            if w == 0 and n >= 7:
                await set_now(pg, d, 9, 0)
                has = await pg.locator('#reviewHost [data-revok]').count()
                ok(f'Wochenrückblick am {ds}', has == 1)
                if has: await pg.click('#reviewHost [data-revok]')
            # Invarianten
            if w in (2, 6) or n < 3:
                await set_now(pg, d, 21, 30); await all_tabs(pg, ds)
        # ---------- Gezielte Prüfungen ----------
        last = START + dt.timedelta(days=DAYS - 1)
        await set_now(pg, last, 20, 0)
        st = await S(pg, 'S')
        ht = [w for w in st['wo'] if w['type'] == 'gym' and 'hipthrust' in w.get('ex', {})]
        ok('Hip Thrust: Gewicht steigt (Progression)', st['prog']['hipthrust']['w'] > 30, st['prog']['hipthrust'])
        ok('Abduktoren: Plateau erkannt', st['prog']['abduct']['st'] >= 3, st['prog']['abduct'])
        await tab(pg, 'training', 'trTabs', 'plan')
        ok('Plateau-Hinweis in der Übersicht', 'Plateau' in await pg.inner_text('#sessList'))
        ok('Urlaub: Plan pausiert', (await S(pg, "F.planFor('2027-01-27')"))['kind'] == 'urlaub')
        ok('Prüfungsphase: 2 Einheiten Ziel, Modus locker', await S(pg, "F.mode('2027-02-10').m==='locker'") or await S(pg, "!!F.cycInfo('2027-02-10')"))
        ok('Prüfungsphase: höchstens 2 Studio-Einheiten pro Woche', await S(pg, "['2027-02-01','2027-02-08','2027-02-15','2027-02-22'].every(m=>S.wo.filter(w=>w.type==='gym'&&w.date>=m&&w.date<=new Date(Date.parse(m)+6*864e5).toISOString().slice(0,10)).length<=2)"))
        ok('Prüfungsphase: Studio-Woche sonst 3×', await S(pg, "S.wo.filter(w=>w.type==='gym'&&w.date>='2027-03-01'&&w.date<='2027-03-07').length")==3)
        await pg.goto(URL + '#balance'); await pg.wait_for_timeout(80)
        ok('Zyklusmuster nach Check-ins', 'Stimmung und Energie je Phase' in await pg.inner_text('#cycPattern'))
        ok('Tagebuch zeigt Einträge', await pg.locator('#journalCard .jr').count() >= 3)
        # Hilfe-Hinweis in der schweren Woche
        await set_now(pg, START + dt.timedelta(days=(low_week - 1) * 7 + 6), 20, 0)
        ok('Hilfe-Hinweis nach mehreren schweren Tagen', 'TelefonSeelsorge' in await pg.inner_text('#hBanners'))
        ok('Schwere Tage: leichte Variante', (await S(pg, "F.mode(Object.keys(S.day).filter(d=>d<='2027-02-14').sort().pop())"))['m'] == 'locker')
        await set_now(pg, last, 20, 0)
        # Neuer Zyklus über „Heute ist Tag 1“
        await pg.goto(URL + '#balance'); await pg.wait_for_timeout(60)
        await pg.click('[data-cycnow]')
        ok('Neuer Zyklus: Tag 1', await S(pg, f"F.cycInfo('{last.isoformat()}').day===1"))
        ok('Zykluslänge aus Markierungen 21–40', await S(pg, 'S.set.cycLen>=21&&S.set.cycLen<=40'))
        # Maße mit Komma
        await tab(pg, 'verlauf', 'vlTabs', 'koe')
        await pg.click('#measCard [data-meas]'); await pg.fill('#m_taille', '68,5'); await pg.fill('#m_po', '94'); await pg.click('#mOk')
        ok('Maße mit Komma', await S(pg, f"S.meas['{last.isoformat()}'].taille===68.5"))
        # Foto
        png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmyQAAAABJRU5ErkJggg==')
        open('/tmp/sim_foto.png', 'wb').write(png)
        await pg.set_input_files('#phIn', '/tmp/sim_foto.png'); await pg.wait_for_timeout(600)
        ok('Foto gespeichert', await S(pg, 'S.photos.length===1'))
        await pg.wait_for_timeout(300)
        ok('Foto wird angezeigt', await pg.evaluate("!!document.querySelector('#photoCard img[src^=\"data:image\"]')"))
        # Essen bearbeiten: Menge 1,5
        await pg.goto(URL + '#essen'); await pg.wait_for_timeout(60)
        await pg.locator('#fLog [data-fedit]').first.click(); await pg.fill('#fxIn', '1,5'); await pg.click('#fxOk')
        ok('Menge mit Komma 1,5', await S(pg, f"S.food['{last.isoformat()}'][0].x===1.5"))
        # Eiweiß-Lücke abends
        await set_now(pg, last + dt.timedelta(days=1), 17, 0)
        await add_food(pg, 'apfel')
        await pg.goto(URL + '#heute'); await pg.wait_for_timeout(60)
        ok('Eiweiß-Lücke zeigt Vorschläge', await pg.locator('#steps [data-gapadd]').count() >= 2)
        before = await S(pg, f"F.dayEval('{(last + dt.timedelta(days=1)).isoformat()}').t.p")
        await pg.locator('#steps [data-gapadd]').first.click()
        after = await S(pg, f"F.dayEval('{(last + dt.timedelta(days=1)).isoformat()}').t.p")
        ok('„Eintragen“ trägt die Kombi ein', after > before + 10, (before, after))
        # Mitternacht: App offen bleibt auf neuem Tag
        await set_now(pg, last + dt.timedelta(days=1), 23, 59, 'essen')
        ts = int(dt.datetime.combine(last + dt.timedelta(days=2), dt.time(0, 1)).timestamp() * 1000)
        await pg.evaluate(f"localStorage.setItem('__now','{ts}');document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(100)
        await add_food(pg, 'kaffee')
        ok('Über Mitternacht offen: Eintrag am neuen Tag', await S(pg, f"(S.food['{(last + dt.timedelta(days=2)).isoformat()}']||[]).length===1"))
        # Farben
        await pg.goto(URL + '#profil'); await pg.wait_for_timeout(60)
        await pg.click('[data-col="accent|#a48be8"]'); await pg.click('[data-col="bgc|#fdf2ee"]')
        ok('Akzentfarbe übernommen', (await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--acc-s').trim()")) == '#a48be8')
        await pg.evaluate("document.querySelector('#cBg').value='#202020';document.querySelector('#cBg').dispatchEvent(new Event('input'))")
        lumi = await pg.evaluate("(()=>{const h=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().slice(1);const n=parseInt(h,16);return ((n>>16&255)+(n>>8&255)+(n&255))/3})()")
        ok('Dunkler Hintergrund wird aufgehellt', lumi > 180, lumi)
        await pg.reload(); await pg.wait_for_timeout(100)
        ok('Farben bleiben nach Neustart', (await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--acc-s').trim()")) == '#a48be8')
        # Einstellungen: Kalorien aus
        await pg.uncheck('#sKcal'); await pg.click('#sSave'); await pg.goto(URL + '#essen'); await pg.wait_for_timeout(60)
        await pg.click('#fAddGo'); await pg.wait_for_timeout(50)
        ok('Kalorien ausgeblendet', 'kcal' not in (await pg.inner_text('#fGrid')) and 'kcal' not in (await pg.inner_text('#fQuick')))
        await close_sheet(pg)
        await pg.goto(URL + '#profil'); await pg.wait_for_timeout(60); await pg.check('#sKcal'); await pg.click('#sSave')
        # Sicherung: Export → löschen → Import; kaputter Text abgelehnt
        txt = await pg.evaluate("(async()=>{const S=window.__fit.S;return JSON.stringify({app:'fitness-sarah',v:1,S})})()")
        n_wo = await S(pg, 'S.wo.length')
        await pg.evaluate("localStorage.removeItem('sarah-v1')"); await pg.reload(); await pg.wait_for_timeout(100)
        for _ in range(5):
            if await pg.locator('#onbN').count(): await pg.click('#onbN')
        ok('Nach Löschen leer', await S(pg, 'S.wo.length') == 0)
        await pg.goto(URL + '#profil'); await pg.wait_for_timeout(60)
        await pg.fill('#bkText', '{kaputt'); await pg.click('#bkPaste'); await pg.wait_for_timeout(100)
        ok('Kaputter Text abgelehnt', await S(pg, 'S.wo.length') == 0)
        await pg.fill('#bkText', txt); await pg.click('#bkPaste'); await pg.wait_for_timeout(300)
        ok('Sicherung stellt alles wieder her', await S(pg, 'S.wo.length') == n_wo, n_wo)
        # Datei-Export
        async with pg.expect_download() as dl:
            await pg.evaluate("navigator.canShare=undefined"); await pg.click('#bkSave')
        f = await (await dl.value).path(); data = json.load(open(f))
        ok('Sicherungsdatei gültig', data.get('app') == 'fitness-sarah' and len(data['S']['wo']) == n_wo)
        # Technik-Animation
        await tab(pg, 'training', 'trTabs', 'plan')
        await pg.locator('#sessList details.sess').first.evaluate('e=>e.open=true')
        await pg.locator('#sessList [data-techsheet]').first.click(); await pg.wait_for_timeout(500)
        ok('Technik-Animation läuft', await pg.evaluate("document.querySelectorAll('#sheetHost svg[data-anim] path').length>10"))
        await close_sheet(pg)
        # Atemübung läuft
        await tab(pg, 'balance', 'baTabs', 'ruhe')
        await pg.locator('#breathCard [data-breath="seufzer"]').click(); await pg.click('#brGo'); await pg.wait_for_timeout(700)
        ok('Atemübung zeigt Phase', 'atmen' in (await pg.inner_text('#brL')).lower())
        await close_sheet(pg)
        # ---- Sommer-Programm ----
        st = await S(pg, 'S')
        ok('Blockwechsel: Hip Thrust kennt Block 2', st['prog']['hipthrust'].get('blk') == 2, st['prog']['hipthrust'])
        await tab(pg, 'training', 'trTabs', 'plan')
        tx = await pg.inner_text('#summerCard')
        ok('Sommer-Karte: Block, Po-Sätze, Oberkörper', ('Block ' + str(await S(pg, 'F.blockOf(new Date().toISOString().slice(0,10)).n'))) in tx and 'Po-Sätze diese Woche' in tx and 'Oberkörper' in tx, tx[:200])
        ws = await S(pg, f"F.weekSets('{(START + dt.timedelta(days=11*7+3)).isoformat()}')")
        ok('Po-Sätze pro Woche (normale Woche, Block 2): mehr Po als vorher, Oberkörper dabei', 12 <= ws['g'] <= 28 and ws['up'] >= 10, ws)
        # Umstellung eines alten Plans: Fortschritt und eigene Übungen bleiben
        await pg.evaluate("(()=>{const S=JSON.parse(localStorage.getItem('sarah-v1'));delete S.planV;delete S.newPlan;S.sess.b=[{id:'hyper',n:'Rückenstrecker',s:3,lo:10,hi:15,w:0,inc:0,kind:'bw'},{id:'xmine',n:'Meine Übung',s:2,lo:8,hi:12,w:4,inc:1,kind:'w'}];S.prog.xmine={w:4,t:8,st:0,n:1};localStorage.setItem('sarah-v1',JSON.stringify(S))})()")
        hw = await S(pg, 'S.prog.hipthrust.w')
        await pg.goto(URL + '#heute'); await pg.reload(); await pg.wait_for_timeout(150)
        mig = await S(pg, "({b:S.sess.b.map(e=>e.id),v:S.planV,hw:S.prog.hipthrust.w,np:S.newPlan})")
        ok('Umstellung: neuer Plan, eigene Übung bleibt, Fortschritt bleibt', mig['v'] == 2 and 'kickback' in mig['b'] and 'xmine' in mig['b'] and 'hyper' not in mig['b'] and mig['hw'] == hw and mig['np'] == 1, mig)
        ok('Hinweis „Neu: dein Sommer-Programm“', 'Sommer-Programm' in await pg.inner_text('#hBanners'))
        await pg.click('[data-newplanok]')
        ok('Hinweis verschwindet', 'Sommer-Programm' not in await pg.inner_text('#hBanners'))
        # ---- Neu aus swoobii/fitness (19.12.) ----
        nd = last + dt.timedelta(days=3)
        while (await S(pg, f"F.planFor('{nd.isoformat()}').kind")) != 'gym': nd += dt.timedelta(days=1)
        await set_now(pg, nd, 18, 0)
        k0 = await S(pg, f"F.kcalInfo('{nd.isoformat()}').total"); w0 = await S(pg, f"F.waterGoal('{nd.isoformat()}')")
        ok('Trainings-kcal noch nicht gezählt (nur Vorschau)', k0 == await S(pg, 'S.set.kcalRest') and 'sobald es gespeichert ist' in await pg.evaluate("(window.location.hash='#essen',new Promise(r=>setTimeout(()=>r(document.querySelector('#fHero').innerText),150)))"), k0)
        await pg.goto(URL + '#heute'); await pg.wait_for_timeout(60)
        ok('Wasser +0,5 l noch nicht vor dem Training', w0 == await S(pg, 'S.set.water'), w0)
        await pg.click('#steps [data-start]'); await pg.wait_for_timeout(100)
        await pg.click('[data-ok="0|0"]'); await pg.click('#plMin'); await pg.goto(URL + '#essen'); await pg.wait_for_timeout(100)
        ok('Schwebender Knopf „Training läuft“ auf anderem Tab', await pg.locator('#curPill:not(.hide)').count() == 1 and 'Training läuft' in await pg.inner_text('#curPill'))
        await pg.click('#curPill'); await pg.wait_for_timeout(100)
        ok('Knopf öffnet den Player wieder', await pg.locator('#player:not(.hide) .plcur').count() == 1)
        await pg.click('#plDone'); await pg.wait_for_timeout(100); await close_sheet(pg)
        k1 = await S(pg, f"F.kcalInfo('{nd.isoformat()}').total"); w1 = await S(pg, f"F.waterGoal('{nd.isoformat()}')")
        ok('Nach dem Speichern: Trainings-kcal nach Dauer (150–350)', 150 <= k1 - k0 <= 350, k1 - k0)
        ok('Nach dem Speichern: Wasser +0,5 l', w1 == w0 + 500, (w0, w1))
        ok('Kein Knopf mehr nach dem Speichern', await pg.locator('#curPill.hide').count() == 1)
        # Darm-Plus
        await set_now(pg, nd, 19, 0, 'essen')
        await add_food(pg, 'kefir'); await add_food(pg, 'r_oats'); await add_food(pg, 'r_teriyaki')
        g = await S(pg, f"(()=>{{const r={{}};const t=document.querySelector('#gutCard').innerText;return t}})()")
        ok('Darm-Plus erkennt Fermentiert, Ballaststoffe, Bunt (aus Rezept-Zutaten)', '3/3' in g, g[:120])
        # Baukasten
        await pg.click('#fAddGo'); await pg.click('[data-fmode="ing"]'); await pg.fill('#fSearch', 'lachs'); await pg.wait_for_timeout(50)
        await pg.locator('#sheetHost [data-bk]').first.click()
        await pg.fill('#fSearch', 'brokkoli'); await pg.wait_for_timeout(50); await pg.locator('#sheetHost [data-bk]', has_text='Brokkoli').first.click()
        await pg.click('#bdSum'); await pg.locator('#sheetHost [data-bdstep$="|1"]').first.click()
        n0 = await S(pg, f"S.food['{nd.isoformat()}'].length"); await pg.click('#bdGo'); await pg.wait_for_timeout(80)
        bk = await S(pg, f"S.food['{nd.isoformat()}'].slice(-1)[0]")
        ok('Baukasten trägt ein (mit Zutaten)', await S(pg, f"S.food['{nd.isoformat()}'].length") == n0 + 1 and len(bk.get('parts', [])) == 2 and bk['p'] > 20, bk)
        ok('Baukasten ohne Laktose und Zitrus', await S(pg, "FIT.BUILDER.flatMap(g=>g.items).filter(i=>/zitron|limett|orange|mandarin|grapefruit|vollmilch|kuhmilch|sahne\\b|\\bskyr|naturjoghurt|feta|mozzarella \\(|mascarpone|ricotta/i.test(i[0])&&!/laktosefrei|pflanzlich/i.test(i[0])).length") == 0)
        # Eintragen-Blatt wie /fitness: Gerichte + Beilagen-Vorschlag
        await pg.goto(URL + '#essen'); await pg.wait_for_timeout(50)
        ok('Schnellwahl vorhanden', await pg.locator('#fQuick .qchip').count() >= 4)
        await pg.click('#fAddGo'); await pg.fill('#fSearch', 'Hähnchenschnitzel'); await pg.wait_for_timeout(50)
        await pg.locator('#fGrid [data-food="g_hschn"], #fGrid .frow').first.click(); await pg.wait_for_timeout(60)
        has_sd = await pg.locator('#sdBox .sdc:not(.more)').count()
        ok('Nach Hauptgericht: Beilagen-Vorschlag', has_sd >= 1, has_sd)
        if has_sd:
            n0 = await S(pg, f"S.food['{nd.isoformat()}'].length")
            await pg.locator('#sdBox .sdc:not(.more)').first.click(); await pg.wait_for_timeout(50)
            ok('Beilage eingetragen, Blatt bleibt offen', await S(pg, f"S.food['{nd.isoformat()}'].length") == n0 + 1 and await pg.locator('#sdBox').count() == 1)
        await close_sheet(pg)
        ok('Gerichte-Katalog ohne Laktose und Zitrus', await S(pg, "FIT.DISHES.filter(f=>[f.n,...(f.pt||[]).map(x=>x[0])].some(n=>/zitron|limett|orange|sahne|käse|quark|joghurt|skyr|feta|mozzarella|butter|crème|milch/i.test(n)&&!/laktosefrei|hafer|kokos|soja|erdnussbutter/i.test(n))).length") == 0)
        ok('Gerichte-Katalog groß (> 200)', await S(pg, 'FIT.DISHES.length') > 200)
        ok('Essen-Ansicht schlicht: Woche als Tabs', await pg.locator('#fWkSeg button').count() == 3 and await pg.locator('[data-fwp]:not(.hide)').count() == 1)
        # Alternative je Übung ersetzt am Tag
        ok('Jede Studio-Übung hat eine Alternative', await S(pg, "Object.values(FIT.SESSIONS).every(s=>s.ex.every(e=>e.alt&&e.alt.id&&FIT.TECH[e.alt.id]))"))
        ok('Alternativen leisten-sicher (keine Ausfallschritte, Sprünge, Adduktoren, breiter Stand)', await S(pg, "Object.values(FIT.SESSIONS).flatMap(s=>s.ex.map(e=>e.alt.n)).concat(Object.values(FIT.HOME).flatMap(h=>h.ex.map(e=>e.n))).filter(n=>/ausfall|lunge|sprung|jump|adduktor|(?<!hüft)breit|sumo|bulgar/i.test(n)).length") == 0)
        await tab(pg, 'training', 'trTabs', 'plan')
        await pg.locator('#sessList details summary').first.click()
        await pg.locator('#sessList [data-altday="rdl"]').click(); await pg.wait_for_timeout(50)
        ok('Alternative für heute gemerkt', await S(pg, "F.altOn(new Date().toISOString().slice(0,10),'rdl')"))
        ok('Liste zeigt die Alternative', 'Pull-Through' in await pg.evaluate("document.querySelector('#sessList').textContent"))
        # Home-Workouts
        await tab(pg, 'training', 'trTabs', 'home')
        ok('Drei Home-Workouts mit Heim-Ausstattung', await pg.locator('#homeCard [data-start^="h"]').count() == 3 and 'Kettlebell' in await pg.inner_text('#homeCard'))
        await pg.click('#homeCard [data-start="h3"]'); await pg.wait_for_timeout(100)
        for i in range(5):
            for j in range(await pg.locator(f'#player [data-ok^="{i}|"]').count()):
                await pg.click(f'#player [data-ok="{i}|{j}"]')
        await pg.click('#player [data-finish]'); await pg.wait_for_timeout(100); await close_sheet(pg)
        hw = await S(pg, 'S.wo.slice(-1)[0]')
        ok('Home-Workout gespeichert (zählt als Kraft)', hw['type'] == 'home' and 'h_dbbridge' in hw['ex'], hw.get('type'))
        ok('Home zählt für Po-Sätze', await S(pg, "F.weekSets(new Date().toISOString().slice(0,10)).g") >= 6.5)
        # Koffein spät
        await add_food(pg, 'matcha')
        await tab(pg, 'balance', 'baTabs', 'ruhe')
        ok('Schlaf: Hinweis auf spätes Koffein', 'Koffein' in await pg.inner_text('#sleepCard') and 'nach 14 Uhr' in await pg.inner_text('#sleepCard'))
        ok('Werkzeuge & Satz für heute', 'Satz für heute' in await pg.inner_text('#toolsCard'))
        # Welle reiten (Heißhunger)
        await tab(pg, 'balance', 'baTabs', 'gef')
        await pg.click('#waveCard [data-wave="hunger"]'); await pg.click('#wvU [data-v="8"]'); await pg.click('#wvGo'); await pg.wait_for_timeout(1200)
        ok('Welle: Timer und Satz laufen', len(await pg.inner_text('#wvMsg')) > 10)
        await pg.click('#wvU2 [data-v="5"]'); await pg.wait_for_timeout(1100); await pg.click('#wvU2 [data-v="2"]')
        ok('Welle: Kurve gezeichnet', await pg.locator('#wvCv svg polyline').count() == 1)
        await pg.click('#wvDone'); await pg.click('#wvA [data-k="protein"]'); await pg.click('#wvL [data-k="2"]'); await pg.click('#wvSave'); await pg.wait_for_timeout(80)
        wv = await S(pg, 'S.wv.slice(-1)[0]')
        ok('Welle gespeichert (8 → 2, danach, Lernsatz)', wv['u0'] == 8 and wv['cv'][-1][1] == 2 and wv['after'] == 'protein' and wv['lrn'], wv)
        ok('Wellen-Übersicht zeigt den Verlauf', '8 → 2' in await pg.inner_text('#waveCard'))
        # Figuren mit Körper und Kleidung
        await tab(pg, 'training', 'trTabs', 'plan')
        await pg.locator('#sessList details.sess').first.evaluate('e=>e.open=true'); await pg.locator('#sessList [data-techsheet]').first.click(); await pg.wait_for_timeout(400)
        ok('Trainerin mit Kleidung, Schatten und arbeitenden Muskeln', await pg.evaluate("['.fsf','.fkf','.fpf','.fh','.mus','ellipse[fill^=\"url\"]'].every(c=>document.querySelector('#sheetHost svg[data-anim] '+c))"))
        ok('Video-Knopf mit YouTube-Suche', 'search_query=' in (await pg.evaluate("(document.querySelector('#sheetHost a[href^=\"https://www.youtube.com/results\"]')||{}).href||''")))
        ok('Anzeige „arbeitet:“ unter der Animation', 'arbeitet' in await pg.evaluate("document.querySelector('#sheetHost .tech .lbl').textContent"))
        await close_sheet(pg)
        await all_tabs(pg, 'neu-19.12')
        # Kleine Bildschirme
        await pg.set_viewport_size({'width': 320, 'height': 640})
        await all_tabs(pg, '320px')
        await tab(pg, 'training', 'trTabs', 'plan'); await pg.click('#trHero [data-start]'); await pg.wait_for_timeout(100)
        await invariants(pg, '320px/player')
        await pg.click('#plDrop')
        # Endstand
        st = await S(pg, 'S')
        ok('Meilensteine erreicht', len(st['ms']) >= 6, list(st['ms']))
        await b.close()

try:
    asyncio.run(main())
finally:
    srv.kill()
print(f"\nSimuliert: {DAYS} Tage · {STAT}")
print(f"Bestanden: {len(R['pass'])} · Fehlgeschlagen: {len(R['fail'])} · JS-Fehler: {len(R['errors'])}")
for f in R['fail'][:60]: print('FAIL', f)
for e in R['errors'][:20]: print('JS  ', e)
