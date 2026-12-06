// Französische (/fr/) und englische (/en/) Fassung: jede Seite gleich aufgebaut wie die deutsche, übersetzte Texte, Sprachumschalter.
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

// Gleiche Seite in drei Sprachen (DE ist die Vorlage)
const SITE = [
  { de: 'index.html', fr: 'fr/index.html', en: 'en/index.html' },
  { de: 'produktionen.html', fr: 'fr/productions.html', en: 'en/productions.html' },
  { de: 'dem-schweigen-so-nah.html', fr: 'fr/dem-schweigen-so-nah.html', en: 'en/dem-schweigen-so-nah.html' },
  { de: 'ueber-uns.html', fr: 'fr/a-propos.html', en: 'en/about.html' },
];
const url = (f) => '/' + f.replace(/index\.html$/, '');

for (const pg of SITE) for (const L of ['fr', 'en']) test(`${pg[L]} hat denselben Aufbau wie ${pg.de}`, async () => {
  const de = await readFile(new URL(pg.de, root), 'utf8');
  const fr = await readFile(new URL(pg[L], root), 'utf8');
  assert.match(fr, new RegExp(`<html lang="${L}">`));
  assert.match(fr, /<meta name="robots" content="noindex">/);
  assert.deepEqual(ids(fr), ids(de), 'IDs (Abschnitte, Dialoge) gleich und in gleicher Reihenfolge');
  assert.deepEqual(imgs(fr), imgs(de), 'gleiche Bilder');
  assert.deepEqual(hrefs(fr), hrefs(de), 'gleiche Anker, externe Links, Mail und Telefon');
  if (de.includes('nojs-bank')) for (const v of ['DE14 1001 1001 2849 3506 03', 'FFD Production Film', 'Unterstützung Produktion Dem Schweigen so nah']) assert.ok(fr.includes(v), v);
  // Keine relativen Pfade (würden unter /fr/ ins Leere zeigen)
  assert.doesNotMatch(fr, /\s(src|href)="(css|js|img|vendor)\//);
  // Sprachumschalter und hreflang zeigen auf die passende Seite jeder Sprache
  for (const k of ['de', 'fr', 'en']) {
    assert.ok(fr.includes(`<link rel="alternate" hreflang="${k}" href="${url(pg[k])}">`), `hreflang ${k}`);
    assert.match(fr, new RegExp(`<a href="${url(pg[k]).replace(/\./g, '\\.')}" hreflang="${k}"`), `Umschalter ${k}`);
  }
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
    for (const de of ['Projekt unterstützen', 'Ältere News', 'Kopieren', 'Schließen', 'Klicken oder scrollen']) assert.ok(!text.includes(de), de);
    assert.deepEqual(external, []);
  } finally { await browser.close(); }
});

test('fr: Projektseite mit Finanzierung und Überweisungs-Dialog', async () => {
  const { page, browser, external } = await openPage(srv.url + '/fr/dem-schweigen-so-nah.html');
  try {
    await page.waitForFunction(() => /préproduction|Financement|tournage|postproduction/i.test(document.getElementById('cf-status').textContent));
    await page.locator('#projekte .btn[data-open="bank"]').click();
    await page.waitForSelector('#dlg-bank[open] #qr svg');
    assert.equal(await page.locator('#b-iban').textContent(), 'DE14 1001 1001 2849 3506 03');
    assert.equal(await page.locator('.dlg-x').first().textContent(), 'Fermer');
    assert.deepEqual(external, []);
  } finally { await browser.close(); }
});

test('Sprachumschalter auf der Startseite: nimmt den Abschnitt mit', async () => {
  const { page, browser } = await openPage(srv.url + '/#geschichte', { reducedMotion: true });
  try {
    assert.equal(await page.locator('.lang a[aria-current="true"]').textContent(), 'DE');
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
    for (const de of ['Projekt unterstützen', 'Ältere News', 'Kopieren', 'Schließen', 'Soutenir', 'Fermer']) assert.ok(!text.includes(de), de);
    assert.equal(await page.locator('.lang a').count(), 3);
    assert.deepEqual(external, []);
  } finally { await browser.close(); }
});

test('en: Projektseite mit Finanzierung', async () => {
  const { page, browser } = await openPage(srv.url + '/en/dem-schweigen-so-nah.html');
  try {
    await page.waitForFunction(() => /pre-production|Crowdfunding|Filming|post-production|funded/i.test(document.getElementById('cf-status').textContent));
    assert.equal(await page.locator('#cf-goal').textContent(), '€10,000');
  } finally { await browser.close(); }
});
