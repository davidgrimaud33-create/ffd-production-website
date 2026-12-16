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
    assert.equal(await text(page, 'a.cta[href="/dem-schweigen-so-nah#unterstuetzen"]'), 'Jetzt unterstützen');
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
    for (const href of ['/#impressum', '/datenschutz.html', '/dem-schweigen-so-nah']) {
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

// Doppelporträts: zweite Ebene per Klick, Tastatur, Hover (nur Zugabe)
const sichtbar = (page, sel) => page.$eval(sel, (e) => getComputedStyle(e).opacity);
const gedrueckt = (page, id) => page.$eval(`#figur-${id} .figur__umschalter`, (b) => b.getAttribute('aria-pressed'));

test('zweite Ebene per Klick', async () => {
  await withPage({}, async ({ page }) => {
    const sel = '#gespuert-joerg';
    assert.equal(await gedrueckt(page, 'joerg'), 'false');
    assert.equal(await sichtbar(page, sel), '0');
    await page.click('#figur-joerg .figur__umschalter');
    await page.waitForTimeout(800);
    assert.equal(await gedrueckt(page, 'joerg'), 'true');
    assert.equal(await sichtbar(page, sel), '1');
    await page.click('#figur-joerg .figur__umschalter');
    await page.waitForTimeout(800);
    assert.equal(await gedrueckt(page, 'joerg'), 'false');
    assert.equal(await sichtbar(page, sel), '0');
  });
});

test('zweite Ebene per Tastatur', async () => {
  await withPage({}, async ({ page }) => {
    await page.focus('#figur-thomas .figur__umschalter');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    assert.equal(await gedrueckt(page, 'thomas'), 'true');
    assert.equal(await sichtbar(page, '#gespuert-thomas'), '1');
    await page.keyboard.press('Space');
    await page.waitForTimeout(800);
    assert.equal(await gedrueckt(page, 'thomas'), 'false');
  });
});

test('Hover nur Zugabe, Text bleibt für Screenreader', async () => {
  await withPage({}, async ({ page }) => {
    const sel = '#gespuert-steffi';
    assert.notEqual(await page.$eval(sel, (e) => getComputedStyle(e).display), 'none');
    assert.equal(await page.$eval(sel, (e) => e.closest('[aria-hidden="true"]')), null);
    assert.equal(await sichtbar(page, sel), '0');
    await page.hover('#figur-steffi .figur__gezeigt img');
    await page.waitForTimeout(800);
    assert.equal(await sichtbar(page, sel), '1');
    assert.equal(await gedrueckt(page, 'steffi'), 'false');
  });
});

// Bewegung: Farbdramaturgie, Tür, reduzierte Bewegung, Anker
const bg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number));
const nah = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 3);
const spalt = (page) => page.$eval('.tuer', (t) => t.querySelector('.tuer__spalt').getBoundingClientRect().width / t.getBoundingClientRect().width);
const scrollZu = (page, y) => page.evaluate(async (y) => { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }, y);
const oben = (page, sel) => page.$eval(sel, (e) => e.getBoundingClientRect().top + window.scrollY);

test('Farbwechsel beim Scrollen', async () => {
  await withPage({}, async ({ page }) => {
    await page.waitForTimeout(600);
    assert.ok(nah(await bg(page), [26, 22, 18]), `warm am Anfang: ${await bg(page)}`);
    const y = await oben(page, '#dahinter');
    for (let s = 0; s <= y + 200; s += 400) await scrollZu(page, s);
    await page.waitForTimeout(1800);
    assert.ok(nah(await bg(page), [19, 26, 29]), `kalt hinter der Tür: ${await bg(page)}`);
  });
});

test('Tür öffnet sich', async () => {
  await withPage({}, async ({ page }) => {
    await page.waitForTimeout(600);
    assert.ok(await spalt(page) < 0.1, `zu am Anfang: ${await spalt(page)}`);
    const y = await oben(page, '#dahinter');
    for (let s = 0; s <= y; s += 300) await scrollZu(page, s);
    await page.waitForTimeout(1500);
    assert.ok(await spalt(page) >= 0.4, `offen danach: ${await spalt(page)}`);
  });
});

test('reduzierte Bewegung', async () => {
  await withPage({ reducedMotion: true }, async ({ page }) => {
    await page.waitForTimeout(600);
    assert.equal((await page.$$('.pin-spacer')).length, 0);
    const unsichtbar = await page.$$eval('.reveal', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    assert.equal(unsichtbar, 0);
    assert.ok(await spalt(page) >= 0.4);
  });
});

test('Anker tuer', async () => {
  await withPage({}, async ({ page }) => {
    await page.waitForTimeout(1500);
    const top = await page.$eval('#tuer', (e) => e.getBoundingClientRect().top);
    assert.ok(Math.abs(top) < 120, `#tuer oben im Bild (${top})`);
    assert.equal(await page.$eval('#tuer .szene', (e) => getComputedStyle(e).opacity), '1');
    assert.ok(await spalt(page) >= 0.4, `offen bei direktem Aufruf: ${await spalt(page)}`);
  }, P + '#tuer');
});

// Feinschliff nach der Gesamtprüfung
const gepinnt = (page) => page.$$eval('.pin-spacer', (e) => e.length);

test('bei genau 900 px kein Pin der gestapelten Tür', async () => {
  await withPage({ width: 900, height: 700 }, async ({ page }) => {
    await page.waitForTimeout(600);
    assert.equal(await gepinnt(page), 0);
  });
});

test('Pin folgt dem Drehen des Tablets', async () => {
  await withPage({ width: 1180, height: 820 }, async ({ page }) => {
    await page.waitForTimeout(600);
    assert.equal(await gepinnt(page), 1, 'quer: Pin');
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.waitForTimeout(800);
    assert.equal(await gepinnt(page), 0, 'hochkant: kein Pin');
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.waitForTimeout(800);
    assert.equal(await gepinnt(page), 1, 'wieder quer: Pin');
  });
});

for (const [w, h] of [[1280, 720], [1024, 640]]) {
  test(`Tür-Station passt auf ${w}×${h}`, async () => {
    await withPage({ width: w, height: h }, async ({ page }) => {
      await page.waitForTimeout(600);
      const y = await oben(page, '#tuer');
      await scrollZu(page, y);
      await page.waitForTimeout(600);
      const unten = await page.evaluate(() => ['.tuer', '.szene footer'].map((s) => document.querySelector(s).getBoundingClientRect().bottom));
      for (const b of unten) assert.ok(b <= h, `unten ${b} > ${h}`);
    });
  });
}
