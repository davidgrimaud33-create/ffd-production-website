// Intro-Logo, Kopfzeile (Seiten-Navigation, Sprachen) und mobiles Menü.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openPage } from './helpers.mjs';

let srv;
before(async () => { srv = await startServer(); });
after(async () => { await srv.close(); });

async function withPage(path, opts, fn) {
  const o = await openPage(srv.url + path, opts);
  try { await fn(o); } finally { await o.browser.close(); }
}
const T = { timeout: 5000 };
// Warten, bis der Abschnitt oben angekommen ist (statt fester Pausen)
const atTop = (page, id) => page.waitForFunction((id) => {
  const t = document.getElementById(id).getBoundingClientRect().top; return t >= -5 && t <= 80;
}, id, T);
test('logo click goes to geschichte', async () => {
  await withPage('/', {}, async ({ page }) => {
    assert.equal(await page.$eval('.intro-logo img', (i) => i.getAttribute('alt')), 'FFD Production');
    assert.match(await page.$eval('.intro-hint', (e) => e.textContent), /Klicken oder scrollen/);
    await page.click('.intro-logo');
    await atTop(page, 'geschichte');
  });
});

test('intro logo large enough on mobile, no horizontal scroll', async () => {
  await withPage('/', { width: 390, height: 844 }, async ({ page }) => {
    // Die Wortmarke nimmt ca. 35 % der Bildbreite ein (x 440–930 von 1400 px).
    const mark = await page.$eval('.intro-logo img', (i) => i.getBoundingClientRect().width * (490 / 1400));
    assert.ok(mark >= 220 && mark <= 260, `Wortmarke ${Math.round(mark)} px`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontales Scrollen');
  });
});

test('intro logo large on desktop, hint and arrow stay in view', async () => {
  await withPage('/', { width: 1440, height: 900 }, async ({ page }) => {
    const mark = await page.$eval('.intro-logo img', (i) => i.getBoundingClientRect().width * (490 / 1400));
    assert.ok(mark >= 420 && mark <= 520, `Wortmarke ${Math.round(mark)} px`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontales Scrollen');
    const bottom = await page.$eval('#intro .next', (n) => n.getBoundingClientRect().bottom);
    assert.ok(bottom <= 900, `Pfeil unter dem Bildschirmrand (${Math.round(bottom)} px)`);
  });
});

const NAV = [['/produktionen.html', 'Produktionen'], ['/dem-schweigen-so-nah.html', 'Dem Schweigen so nah'], ['/ueber-uns.html', 'Über uns']];

test('Kopfzeile: Seiten-Navigation und Sprachen auf jeder Seite', async () => {
  for (const [path] of [['/'], ...NAV]) {
    await withPage(path, {}, async ({ page }) => {
      const links = await page.$$eval('.site-nav a', (a) => a.map((x) => [x.getAttribute('href'), x.textContent.trim()]));
      assert.deepEqual(links.slice(0, 3), NAV, path);
      assert.equal(links[3][1], 'Kontakt');
      assert.equal(links[3][0], path === '/' ? '#kontakt' : '/#kontakt');
      assert.equal(await page.$$eval('.site-head .lang a', (a) => a.length), 3);
      assert.ok(await page.isVisible('.site-head'), 'Kopfzeile sichtbar');
    });
  }
});

test('Kopfzeile: Klick auf eine Seite und auf Kontakt', async () => {
  await withPage('/', { reducedMotion: true }, async ({ page }) => {
    await Promise.all([page.waitForURL(/produktionen\.html$/), page.click('.site-nav a[href="/produktionen.html"]')]);
    assert.equal(await page.$eval('.site-nav a[aria-current="page"]', (a) => a.textContent.trim()), 'Produktionen');
    await Promise.all([page.waitForURL(/\/#kontakt$/), page.click('.site-nav a[href="/#kontakt"]')]);
    await atTop(page, 'kontakt');
  });
});

test('Sprachwechsel auf einer Unterseite führt zur gleichen Seite in der anderen Sprache', async () => {
  await withPage('/ueber-uns.html#vita', { reducedMotion: true }, async ({ page }) => {
    await atTop(page, 'vita');
    await Promise.all([page.waitForURL(/\/en\/about\.html#vita$/), page.click('.lang a[hreflang="en"]')]);
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
    await Promise.all([page.waitForURL(/\/fr\/a-propos\.html#vita$/), page.click('.lang a[hreflang="fr"]')]);
  });
});

test('mobile 390', async () => {
  await withPage('/', { width: 390, height: 800 }, async ({ page }) => {
    assert.equal(await page.$eval('.site-nav', (d) => getComputedStyle(d).display), 'none');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
    // Menü-Knopf: klein, rund, unten rechts
    const b = await page.$eval('.menu-btn', (b) => { const r = b.getBoundingClientRect(); return { w: r.width, right: innerWidth - r.right, bottom: innerHeight - r.bottom, radius: getComputedStyle(b).borderRadius }; });
    assert.ok(b.w > 0 && b.w <= 56, `Breite ${b.w}`);
    assert.ok(b.right <= 32 && b.bottom <= 32, `Lage rechts ${b.right}, unten ${b.bottom}`);
    assert.equal(b.radius, '50%');
    await page.click('.menu-btn');
    await page.waitForFunction(() => document.getElementById('menu').open, null, T);
    await page.waitForFunction(() => document.querySelector('.menu-btn').getAttribute('aria-expanded') === 'true', null, T);
    assert.deepEqual(await page.$$eval('#menu nav a', (a) => a.map((x) => x.getAttribute('href'))), ['/', ...NAV.map((n) => n[0]), '#kontakt']);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('menu').open, null, T);
    await page.waitForFunction(() => document.querySelector('.menu-btn').getAttribute('aria-expanded') === 'false', null, T);
    await page.waitForFunction(() => document.activeElement === document.querySelector('.menu-btn'), null, T);
    await page.click('.menu-btn');
    await page.waitForFunction(() => document.getElementById('menu').open, null, T);
    await page.click('#menu a[href="#kontakt"]');
    await page.waitForFunction(() => !document.getElementById('menu').open, null, T);
    await atTop(page, 'kontakt');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt', 'Fokus auf dem Ziel-Abschnitt, nicht auf dem Menü-Knopf');
  });
});
