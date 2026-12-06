// Französische (/fr/) und englische (/en/) Fassung: gleicher Aufbau wie die deutsche Seite, französische Texte, Sprachumschalter.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { startServer, openPage } from './helpers.mjs';

let srv;
before(async () => { srv = await startServer(); });
after(async () => { await srv.close(); });

const root = new URL('../public/', import.meta.url);
const ids = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const imgs = (h) => [...h.matchAll(/<img[^>]*\ssrc="\/?([^"]+)"/g)].map((m) => m[1]);
const hrefs = (h) => [...h.matchAll(/\shref="(#[^"]*|https?:[^"]+|mailto:[^"]+|tel:[^"]+)"/g)].map((m) => m[1]);

for (const L of ['fr', 'en']) test(`${L}/index.html hat denselben Aufbau wie index.html`, async () => {
  const de = await readFile(new URL('index.html', root), 'utf8');
  const fr = await readFile(new URL(`${L}/index.html`, root), 'utf8');
  assert.match(fr, new RegExp(`<html lang="${L}">`));
  assert.match(fr, /<meta name="robots" content="noindex">/);
  assert.deepEqual(ids(fr), ids(de), 'IDs (Abschnitte, Dialoge) gleich und in gleicher Reihenfolge');
  assert.deepEqual(imgs(fr), imgs(de), 'gleiche Bilder');
  assert.deepEqual(hrefs(fr), hrefs(de), 'gleiche Anker, externe Links, Mail und Telefon');
  // Kontodaten identisch (noscript-Block)
  for (const v of ['DE14 1001 1001 2849 3506 03', 'FFD Production Film', 'Unterstützung Produktion Dem Schweigen so nah']) assert.ok(fr.includes(v), v);
  // Keine relativen Pfade (würden unter /fr/ ins Leere zeigen)
  assert.doesNotMatch(fr, /\s(src|href)="(css|js|img|vendor)\//);
});

test('fr: französische Texte, News und Finanzierung', async () => {
  const { page, browser, external } = await openPage(srv.url + '/fr/');
  try {
    await page.waitForSelector('.nw');
    const text = await page.evaluate(() => document.body.textContent);
    assert.match(text, /Soutenir le projet/);
    assert.match(text, /Actualités plus anciennes/);
    assert.match(await page.locator('.nw-title').first().textContent(), /Le nouveau site|Amar & Lena|coréalisent/);
    assert.equal(await page.locator('.nw[lang="de"]').count(), 0, 'alle Meldungen haben eine französische Fassung');
    assert.match(await page.locator('#cf-status').textContent(), /préproduction|Financement|tournage|postproduction/i);
    for (const de of ['Projekt unterstützen', 'Ältere News', 'Kopieren', 'Schließen', 'Klicken oder scrollen']) assert.ok(!text.includes(de), de);
    await page.locator('#projekte .btn[data-open="bank"]').click();
    await page.waitForSelector('#dlg-bank[open] #qr svg');
    assert.equal(await page.locator('#b-iban').textContent(), 'DE14 1001 1001 2849 3506 03');
    assert.deepEqual(external, []);
  } finally { await browser.close(); }
});

test('Sprachumschalter: auf beiden Seiten, nimmt den Abschnitt mit', async () => {
  const { page, browser } = await openPage(srv.url + '/#geschichte', { reducedMotion: true });
  try {
    assert.equal(await page.locator('.lang a[aria-current="true"]').textContent(), 'DE');
    await page.waitForFunction(() => document.querySelector('.dots a[href="#geschichte"]')?.getAttribute('aria-current') === 'true');
    await Promise.all([page.waitForURL(/\/fr\/#geschichte$/), page.locator('.lang a[hreflang="fr"]').click()]);
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'fr');
    assert.equal(await page.locator('.lang a[aria-current="true"]').textContent(), 'FR');
    await Promise.all([page.waitForURL(/\/#geschichte$/), page.locator('.lang a[hreflang="de"]').click()]);
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'de');
  } finally { await browser.close(); }
});

test('fr mobil 390: kein waagerechtes Scrollen, Umschalter erreichbar', async () => {
  const { page, browser } = await openPage(srv.url + '/fr/', { width: 390, height: 844 });
  try {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const box = await page.locator('.lang').boundingBox();
    assert.ok(box && box.width >= 88 && box.y >= 0);
  } finally { await browser.close(); }
});

test('en: englische Texte, News und Finanzierung', async () => {
  const { page, browser, external } = await openPage(srv.url + '/en/');
  try {
    await page.waitForSelector('.nw');
    const text = await page.evaluate(() => document.body.textContent);
    assert.match(text, /Support the project/);
    assert.match(text, /Older news/);
    assert.equal(await page.locator('.nw[lang="de"]').count(), 0, 'alle Meldungen haben eine englische Fassung');
    assert.match(await page.locator('#cf-status').textContent(), /pre-production|Crowdfunding|Filming|post-production|funded/i);
    assert.equal(await page.locator('#cf-goal').textContent(), '€10,000');
    for (const de of ['Projekt unterstützen', 'Ältere News', 'Kopieren', 'Schließen', 'Soutenir', 'Fermer']) assert.ok(!text.includes(de), de);
    assert.equal(await page.locator('.lang a').count(), 3);
    assert.deepEqual(external, []);
  } finally { await browser.close(); }
});
