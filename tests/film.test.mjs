// Präsentationsseite „Der Film“ (nur Deutsch, Entwurf): Stationen, Inhalte, Kennzeichnung, ohne JS, Mobil.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openPage } from './helpers.mjs';

const P = '/der-film.html';
const IDS = ['fassade', 'maenner', 'tuer', 'dahinter', 'zeile', 'mitschreiben'];

let srv;
before(async () => { srv = await startServer(); });
after(async () => { await srv.close(); });

async function withPage(opts, fn, path = P) {
  const o = await openPage(srv.url + path, opts);
  try { await fn(o); } finally { await o.browser.close(); }
}
const text = (page, sel) => page.$eval(sel, (e) => e.textContent.replace(/\s+/g, ' ').trim());

test('sechs Stationen in Reihenfolge', async () => {
  await withPage({}, async ({ page }) => {
    assert.deepEqual(await page.$$eval('section.station', (s) => s.map((e) => e.id)), IDS);
  });
});

test('keine externen Ressourcen, noindex', async () => {
  await withPage({}, async ({ page, external }) => {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    });
    assert.deepEqual(external, []);
    assert.equal(await page.$eval('meta[name=robots]', (m) => m.content), 'noindex');
  });
});

test('Titel und Rot nur zweimal', async () => {
  await withPage({}, async ({ page }) => {
    assert.match(await text(page, 'h1'), /Dem Schweigen so nah/i);
    const counts = await page.evaluate(() => {
      const all = [...document.querySelectorAll('body *')];
      return {
        rot: all.filter((e) => getComputedStyle(e).color === 'rgb(210, 35, 44)' && e.textContent.trim()).map((e) => e.textContent.trim()),
        aktion: all.filter((e) => getComputedStyle(e).backgroundColor === 'rgb(176, 27, 35)').length,
      };
    });
    assert.deepEqual(counts.rot, ['Schweigen']);
    assert.equal(counts.aktion, 1);
  });
});

test('Unterstützen führt zur Projektseite', async () => {
  await withPage({}, async ({ page }) => {
    assert.equal(await text(page, 'a.cta[href="/dem-schweigen-so-nah.html#unterstuetzen"]'), 'Jetzt unterstützen');
  });
});

test('Hilfetelefon', async () => {
  await withPage({}, async ({ page }) => {
    assert.match(await text(page, '#zeile .hilfe'), /116 016/);
    assert.equal(await page.$eval('#zeile .hilfe', (e) => getComputedStyle(e).backgroundColor), 'rgb(30, 41, 45)');
  });
});

test('BKA-Zahl mit Quelle', async () => {
  await withPage({}, async ({ page }) => {
    const t = await text(page, '#zeile');
    assert.match(t, /265\.942/);
    assert.match(t, /Bundeskriminalamt/);
  });
});

test('Zeitplan nur gesicherte Daten', async () => {
  await withPage({}, async ({ page }) => {
    const t = await text(page, '#mitschreiben .zeitplan');
    assert.match(t, /Ende April bis Mai 2027/);
    assert.doesNotMatch(t, /20(2[89]|3\d)/);
  });
});

test('Entwurfsleiste', async () => {
  await withPage({}, async ({ page }) => {
    assert.match(await text(page, '.entwurf'), /^Entwurf/);
    assert.ok(await page.$eval('.entwurf', (e) => e.offsetHeight > 0));
  });
});

test('Bilder gekennzeichnet', async () => {
  await withPage({}, async ({ page }) => {
    const res = await page.$$eval('main img', (imgs) => imgs.map((img) => {
      const fig = img.closest('figure');
      const cap = fig?.querySelector('figcaption')?.textContent || '';
      const mood = img.closest('.moodboard')?.textContent || '';
      return { alt: img.alt.trim(), ok: /KI-generiert, kein Filmstill/.test(cap) || /KI-generiert/.test(mood) || !!img.closest('.tuer'), src: img.getAttribute('src'), deko: !!img.closest('[aria-hidden="true"]') };
    }));
    assert.ok(res.length >= 10, 'mindestens 10 Bilder');
    for (const r of res) {
      if (!r.deko) assert.ok(r.alt.length > 0, `alt fehlt: ${r.src}`);
      assert.ok(r.ok, `Kennzeichnung fehlt: ${r.src}`);
    }
  });
});

test('Impressum und Datenschutz erreichbar', async () => {
  await withPage({}, async ({ page }) => {
    for (const href of ['/#impressum', '/datenschutz.html', '/dem-schweigen-so-nah.html']) {
      assert.ok(await page.$(`a[href="${href}"]`), `Link ${href}`);
    }
  });
});

test('ohne JS alles sichtbar', async () => {
  await withPage({ js: false }, async ({ page }) => {
    const hidden = await page.$$eval('.figur__gespuert, .paar__verdraengt, .reveal, .station', (els) =>
      els.filter((e) => e.offsetHeight === 0 || getComputedStyle(e).opacity !== '1' || getComputedStyle(e).visibility === 'hidden').map((e) => e.className));
    assert.deepEqual(hidden, []);
    assert.ok((await page.$$('.figur__gespuert')).length >= 4);
    assert.equal((await page.$$('.paare .paar')).length, 5);
    const open = await page.$eval('.tuer', (t) => t.querySelector('.tuer__spalt').getBoundingClientRect().width / t.getBoundingClientRect().width);
    assert.ok(open >= 0.4, `Tür offen ohne JS (${open})`);
  });
});

test('mobile ohne Überlauf', async () => {
  await withPage({ width: 390, height: 844 }, async ({ page }) => {
    assert.ok((await page.$$('main .station p')).length >= 10, 'Seite mit Inhalt');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
    const small = await page.$$eval('main p.label', (ps) => ps.filter((p) => parseFloat(getComputedStyle(p).fontSize) < 13).map((p) => p.textContent.slice(0, 30)));
    assert.deepEqual(small, []);
    const klein = await page.$$eval('main p.klein', (ps) => ps.filter((p) => parseFloat(getComputedStyle(p).fontSize) < 14).map((p) => p.textContent.slice(0, 30)));
    assert.deepEqual(klein, []);
    const body = await page.$$eval('main p:not(.klein):not(.label)', (ps) => ps.filter((p) => parseFloat(getComputedStyle(p).fontSize) < 16).map((p) => p.textContent.slice(0, 30)));
    assert.deepEqual(body, []);
  });
});

// Moodbilder: webtauglich und keine Platzhalter mehr (Kopien des Plakats)
import { readFileSync, statSync } from 'node:fs';
const IMG = new URL('../public/img/', import.meta.url).pathname;
const BILDER = ['fest-tisch', 'fest-anstossen', 'joerg-gezeigt', 'joerg-gespuert', 'thomas-gezeigt', 'thomas-gespuert', 'steffi', 'renee', 'tuer', 'treppe', 'fenster', 'flur'];
test('Bilddateien webtauglich', async () => {
  const plakat = readFileSync(IMG + 'plakat-dem-schweigen-so-nah.jpg');
  await withPage({}, async ({ page }) => {
    for (const n of BILDER) {
      const f = `${IMG}film/${n}.jpg`;
      assert.ok(statSync(f).size < 250000, `${n}.jpg zu groß (${statSync(f).size})`);
      assert.ok(!readFileSync(f).equals(plakat), `${n}.jpg ist noch Platzhalter`);
      const w = await page.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return i.naturalWidth; }, `/img/film/${n}.jpg`);
      assert.ok(w <= 1800, `${n}.jpg breiter als 1800 px`);
    }
  });
});

// Warten auf einen Zustand statt fester Pausen: fragt alle 50 ms im Browser nach, höchstens 6 s
async function bis(page, fn, arg, meldung) {
  try { await page.waitForFunction(fn, arg, { timeout: 6000, polling: 50 }); }
  catch { assert.fail(typeof meldung === 'function' ? await meldung() : meldung); }
}
// Seite fertig: geladen und film.js hat die Bewegung eingerichtet (oder bewusst darauf verzichtet)
const bereit = (page) => bis(page, () => document.readyState === 'complete' && (document.documentElement.classList.contains('bewegt') || matchMedia('(prefers-reduced-motion: reduce)').matches), null, 'Seite nicht bereit');

// Doppelporträts: zweite Ebene per Klick, Tastatur, Hover (nur Zugabe)
const sichtbar = (page, sel) => page.$eval(sel, (e) => getComputedStyle(e).opacity);
const gedrueckt = (page, id) => page.$eval(`#figur-${id} .figur__umschalter`, (b) => b.getAttribute('aria-pressed'));
const deckkraft = (page, sel, wert) => bis(page, ([s, w]) => getComputedStyle(document.querySelector(s)).opacity === w, [sel, wert], async () => `${sel}: Deckkraft ${await sichtbar(page, sel)} statt ${wert}`);

test('zweite Ebene per Klick', async () => {
  await withPage({}, async ({ page }) => {
    const sel = '#gespuert-joerg';
    assert.equal(await gedrueckt(page, 'joerg'), 'false');
    assert.equal(await sichtbar(page, sel), '0');
    await page.click('#figur-joerg .figur__umschalter');
    assert.equal(await gedrueckt(page, 'joerg'), 'true');
    await deckkraft(page, sel, '1');
    await page.click('#figur-joerg .figur__umschalter');
    assert.equal(await gedrueckt(page, 'joerg'), 'false');
    await deckkraft(page, sel, '0');
  });
});

test('zweite Ebene per Tastatur', async () => {
  await withPage({}, async ({ page }) => {
    await page.focus('#figur-thomas .figur__umschalter');
    await page.keyboard.press('Enter');
    assert.equal(await gedrueckt(page, 'thomas'), 'true');
    await deckkraft(page, '#gespuert-thomas', '1');
    await page.keyboard.press('Space');
    assert.equal(await gedrueckt(page, 'thomas'), 'false');
    await deckkraft(page, '#gespuert-thomas', '0');
  });
});

test('Hover nur Zugabe, Text bleibt für Screenreader', async () => {
  await withPage({}, async ({ page }) => {
    const sel = '#gespuert-steffi';
    assert.notEqual(await page.$eval(sel, (e) => getComputedStyle(e).display), 'none');
    assert.equal(await page.$eval(sel, (e) => e.closest('[aria-hidden="true"]')), null);
    assert.equal(await sichtbar(page, sel), '0');
    await page.hover('#figur-steffi .figur__gezeigt img');
    await deckkraft(page, sel, '1');
    assert.equal(await gedrueckt(page, 'steffi'), 'false');
  });
});

// Bewegung: Farbdramaturgie, Tür, reduzierte Bewegung, Anker
const bg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number));
const spalt = (page) => page.$eval('.tuer', (t) => t.querySelector('.tuer__spalt').getBoundingClientRect().width / t.getBoundingClientRect().width);
// scrollen und zwei Bildaufbauten abwarten, damit ScrollTrigger den neuen Stand sieht
const scrollZu = (page, y) => page.evaluate((y) => { window.scrollTo(0, y); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, y);
const oben = (page, sel) => page.$eval(sel, (e) => e.getBoundingClientRect().top + window.scrollY);
const farbe = (page, ziel, was) => bis(page, (z) => {
  const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number);
  return c.every((v, i) => Math.abs(v - z[i]) <= 3);
}, ziel, async () => `${was}: ${await bg(page)}`);
const spaltMin = (page, min, was) => bis(page, (m) => {
  const t = document.querySelector('.tuer');
  return t.querySelector('.tuer__spalt').getBoundingClientRect().width / t.getBoundingClientRect().width >= m;
}, min, async () => `${was}: Spalt ${await spalt(page)}`);
const gepinnt = (page) => page.$$eval('.pin-spacer', (e) => e.length);
const pins = (page, n, was) => bis(page, (n) => document.querySelectorAll('.pin-spacer').length === n, n, async () => `${was}: ${await gepinnt(page)} Pins`);

test('Farbwechsel beim Scrollen', async () => {
  await withPage({}, async ({ page }) => {
    await bereit(page);
    await farbe(page, [26, 22, 18], 'warm am Anfang');
    const y = await oben(page, '#dahinter');
    for (let s = 0; s <= y + 200; s += 400) await scrollZu(page, s);
    await farbe(page, [19, 26, 29], 'kalt hinter der Tür');
  });
});

test('Tür öffnet sich', async () => {
  await withPage({}, async ({ page }) => {
    await bereit(page);
    assert.ok(await spalt(page) < 0.1, `zu am Anfang: ${await spalt(page)}`);
    const y = await oben(page, '#dahinter');
    for (let s = 0; s <= y; s += 300) await scrollZu(page, s);
    await spaltMin(page, 0.4, 'offen danach');
  });
});

test('reduzierte Bewegung', async () => {
  await withPage({ reducedMotion: true }, async ({ page }) => {
    await bereit(page);
    assert.equal(await gepinnt(page), 0);
    const unsichtbar = await page.$$eval('.reveal', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    assert.equal(unsichtbar, 0);
    assert.ok(await spalt(page) >= 0.4);
  });
});

test('Anker tuer', async () => {
  await withPage({}, async ({ page }) => {
    await bereit(page);
    await bis(page, () => Math.abs(document.getElementById('tuer').getBoundingClientRect().top) < 120, null,
      async () => `#tuer nicht oben im Bild (${await page.$eval('#tuer', (e) => e.getBoundingClientRect().top)})`);
    await deckkraft(page, '#tuer .szene', '1');
    await spaltMin(page, 0.4, 'offen bei direktem Aufruf');
  }, P + '#tuer');
});

// Feinschliff nach der Gesamtprüfung
test('bei genau 900 px kein Pin der gestapelten Tür', async () => {
  await withPage({ width: 900, height: 700 }, async ({ page }) => {
    await bereit(page);
    assert.equal(await gepinnt(page), 0);
  });
});

test('Pin folgt dem Drehen des Tablets', async () => {
  await withPage({ width: 1180, height: 820 }, async ({ page }) => {
    await bereit(page);
    await pins(page, 1, 'quer');
    await page.setViewportSize({ width: 820, height: 1180 });
    await pins(page, 0, 'hochkant');
    await page.setViewportSize({ width: 1180, height: 820 });
    await pins(page, 1, 'wieder quer');
  });
});

for (const [w, h] of [[1280, 720], [1024, 640]]) {
  test(`Tür-Station passt auf ${w}×${h}`, async () => {
    await withPage({ width: w, height: h }, async ({ page }) => {
      await bereit(page);
      await scrollZu(page, await oben(page, '#tuer'));
      await bis(page, () => Math.abs(document.getElementById('tuer').getBoundingClientRect().top) < 2, null, 'Station nicht oben');
      const unten = await page.evaluate(() => ['.tuer', '.szene footer'].map((s) => document.querySelector(s).getBoundingClientRect().bottom));
      for (const b of unten) assert.ok(b <= h, `unten ${b} > ${h}`);
    });
  });
}

test('alle internen Links erreichbar', async () => {
  await withPage({}, async ({ page }) => {
    const ziele = await page.$$eval('a[href^="/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href').split('#')[0]))]);
    assert.ok(ziele.length >= 3);
    for (const z of ziele) {
      const r = await fetch(srv.url + z);
      assert.equal(r.status, 200, `${z} → ${r.status}`);
    }
  });
});

// Tiefe im Hintergrund: Filmkorn und Licht je Station, zum Vergleich ein- und ausblendbar
const korn = (page) => page.evaluate(() => { const s = getComputedStyle(document.body, '::after'); return { bild: s.backgroundImage, an: s.display !== 'none' && s.opacity !== '0', anim: s.animationName }; });
const licht = (page, id) => page.evaluate((id) => { const s = getComputedStyle(document.getElementById(id), '::before'); return s.display !== 'none' && s.backgroundImage.includes('radial-gradient'); }, id);

test('Filmkorn und Licht sind da, auch ohne JS', async () => {
  for (const js of [true, false]) {
    await withPage({ js }, async ({ page }) => {
      const k = await korn(page);
      assert.ok(k.an && k.bild.includes('svg'), `Korn (js=${js}): ${k.bild.slice(0, 40)}`);
      for (const id of IDS) assert.ok(await licht(page, id), `Licht in ${id} (js=${js})`);
      // Licht liegt hinter dem Inhalt, Text bleibt klickbar
      const oben = await page.evaluate(() => { const h = document.getElementById('h-tuer').getBoundingClientRect(); return document.elementFromPoint(h.left + 5, h.top + h.height / 2)?.closest('#h-tuer') !== null; });
      if (js) assert.ok(oben);
      assert.equal(await page.$eval('.tiefe-schalter', (e) => getComputedStyle(e).display === 'none'), !js, 'Schalter nur mit JS');
    });
  }
});

test('Umschalter für Filmkorn und Licht', async () => {
  await withPage({}, async ({ page }) => {
    const knopf = (n) => `.tiefe-schalter button[data-tiefe="${n}"]`;
    for (const n of ['korn', 'licht']) assert.equal(await page.$eval(knopf(n), (b) => b.getAttribute('aria-pressed')), 'true');
    await page.click(knopf('korn'));
    assert.equal(await page.$eval(knopf('korn'), (b) => b.getAttribute('aria-pressed')), 'false');
    assert.equal((await korn(page)).an, false, 'Korn aus');
    assert.ok(await licht(page, 'fassade'), 'Licht bleibt an');
    await page.click(knopf('licht'));
    assert.equal(await licht(page, 'fassade'), false, 'Licht aus');
    await page.focus(knopf('korn'));
    await page.keyboard.press('Enter');
    assert.equal((await korn(page)).an, true, 'Korn wieder an per Tastatur');
  });
});

test('Filmkorn steht still bei reduzierter Bewegung', async () => {
  await withPage({ reducedMotion: true }, async ({ page }) => {
    assert.equal((await korn(page)).anim, 'none');
  });
  await withPage({}, async ({ page }) => {
    assert.notEqual((await korn(page)).anim, 'none');
  });
});

test('Vergleichsschalter verdeckt die Fußzeile nicht', async () => {
  for (const width of [1440, 390]) {
    await withPage({ width, height: 800 }, async ({ page }) => {
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await bis(page, () => innerHeight + scrollY >= document.documentElement.scrollHeight - 2, null, 'nicht unten');
      const frei = await page.$$eval('footer a', (as) => as.every((a) => {
        const r = a.getBoundingClientRect();
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a;
      }));
      assert.ok(frei, `Fußzeilen-Links verdeckt bei ${width} px`);
    });
  }
});

test('Logline: Lage und Frage typografisch getrennt, Wortlaut unverändert', async () => {
  await withPage({}, async ({ page }) => {
    const t = await text(page, '.logline');
    assert.ok(t.includes('Als eine Polizistin ins Haus eines langjährigen Familienfreundes gerufen wird, glaubt sie an dessen Ehefrau Spuren von Misshandlung zu sehen. Kann sie ihrem Instinkt trauen oder steigert sie sich hinein, weil sie an das familiäre Trauma erinnert wird, dem sie selbst einmal entkommen musste?'), t);
    const stil = (s) => page.$eval(s, (e) => { const c = getComputedStyle(e); return { f: c.fontFamily, i: c.fontStyle, gr: parseFloat(c.fontSize) }; });
    const lage = await stil('.logline__lage'), frage = await stil('.logline__frage');
    assert.notEqual(lage.f, frage.f, 'zwei Schriften');
    assert.equal(frage.i, 'italic');
    assert.ok(lage.gr >= 26 && frage.gr >= 24, `groß genug: ${lage.gr}/${frage.gr}`);
  });
});
