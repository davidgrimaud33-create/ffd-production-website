// Gerüst der Seiten: Abschnitte, Pfeile, Titel, Überschriften, keine externen Requests, ohne JS, Scrollen, alte Anker.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, openPage } from './helpers.mjs';

// Seit der Aufteilung: vier Seiten (hier die deutschen; /fr/ und /en/ prüft fr.test.mjs auf gleichen Aufbau).
const PAGES = {
  '/': { intro: ['Geschichte', '#geschichte'], geschichte: ['News', '#news'], news: ['Entdecken', '#entdecken'], entdecken: ['Kontakt', '#kontakt'], kontakt: ['Nach oben', '#intro'] },
  '/produktionen.html': { abgeschlossen: ['Vita FFD Production', '#vita-ffd'], 'vita-ffd': ['Aktuelles Projekt', '/dem-schweigen-so-nah.html'] },
  '/dem-schweigen-so-nah.html': { projekte: ['Über uns', '/ueber-uns.html'] },
  '/ueber-uns.html': { gruender: ['Vita', '#vita'], vita: ['Simone Geißler', '#simone'], simone: ['Kontakt', '/#kontakt'] },
};
const IDS = Object.keys(PAGES['/']);

let srv;
before(async () => { srv = await startServer(); });
after(async () => { await srv.close(); });

async function withPage(path, opts, fn) {
  const o = await openPage(srv.url + path, opts);
  try { await fn(o); } finally { await o.browser.close(); }
}
const topOf = (page, id) => page.$eval('#' + id, (el) => el.getBoundingClientRect().top);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const [path, arrows] of Object.entries(PAGES)) {
  test(`sections and arrows: ${path}`, async () => {
    await withPage(path, {}, async ({ page }) => {
      assert.deepEqual(await page.$$eval('main > section', (s) => s.map((x) => x.id)), Object.keys(arrows));
      for (const [id, [label, href]] of Object.entries(arrows)) {
        const got = await page.$eval(`#${id} > .next`, (a) => ({ text: a.textContent.trim(), href: a.getAttribute('href') }));
        assert.equal(got.text, label, `Label in #${id}`);
        assert.equal(got.href, href, `Ziel in #${id}`);
      }
      // Kopfzeile: Seiten-Navigation mit markierter aktueller Seite (Startseite: Wortmarke)
      const cur = await page.$$eval('.site-head [aria-current="page"]', (a) => a.map((x) => x.getAttribute('href')));
      assert.deepEqual(cur, [path]);
    });
  });
}

test('title', async () => {
  await withPage('/', {}, async ({ page }) => {
    assert.equal(await page.title(), 'FFD Production – Unabhängige Filmproduktion aus Berlin');
    const desc = await page.$eval('meta[name=description]', (m) => m.content.trim());
    assert.ok(desc.length > 0);
  });
});

for (const path of Object.keys(PAGES)) {
  test(`no external requests: ${path}`, async () => {
    await withPage(path, {}, async ({ page, external }) => {
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
        window.scrollTo(0, document.body.scrollHeight);
      });
      await wait(500);
      assert.deepEqual(external, []);
      assert.equal(await page.$$eval('iframe', (f) => f.length), 0);
    });
  });

  test(`no-JS shows all sections: ${path}`, async () => {
    await withPage(path, { js: false }, async ({ page }) => {
      const res = await page.$$eval('main > section', (s) => s.map((x) => ({ id: x.id, h: x.offsetHeight, t: x.innerText.trim().length })));
      assert.equal(res.length, Object.keys(PAGES[path]).length);
      for (const r of res) {
        assert.ok(r.h >= 300, `#${r.id} Höhe ${r.h}`);
        assert.ok(r.t > 0, `#${r.id} ohne Text`);
      }
    });
  });
}

test('arrow click scrolls', async () => {
  await withPage('/', {}, async ({ page }) => {
    await page.click('#intro .next');
    await wait(2000);
    const t = await topOf(page, 'geschichte');
    assert.ok(t >= -5 && t <= 80, `#geschichte top ${t}`);
  });
});

test('deep link + alias + alte Anker der Startseite', async () => {
  await withPage('/#news', {}, async ({ page }) => {
    await wait(1000);
    const t = await topOf(page, 'news');
    assert.ok(t >= -5 && t <= 80, `#news top ${t}`);
  });
  // Abschnitte, die früher auf der Startseite lagen, öffnen ihre neue Seite
  for (const [hash, target] of [['#vita', '/ueber-uns.html#vita'], ['#projekt', '/dem-schweigen-so-nah.html#projekte'], ['#abgeschlossen', '/produktionen.html#abgeschlossen'], ['#unterstuetzen', '/dem-schweigen-so-nah.html#unterstuetzen']]) {
    await withPage('/' + hash, {}, async ({ page }) => {
      await page.waitForURL((u) => u.pathname + u.hash === target);
    });
  }
  await withPage('/fr/#gruender', {}, async ({ page }) => {
    await page.waitForURL((u) => u.pathname + u.hash === '/fr/a-propos.html#gruender');
  });
});

test('reduced motion', async () => {
  await withPage('/', { reducedMotion: true }, async ({ page }) => {
    assert.equal(await page.evaluate(() => window.FFD && window.FFD.lenis), null);
    await page.click('#intro .next');
    await wait(100);
    const t = await topOf(page, 'geschichte');
    assert.ok(t >= -5 && t <= 80, `#geschichte top ${t}`);
  });
});

for (const path of Object.keys(PAGES)) {
  test(`no spenden: ${path}`, async () => {
    await withPage(path, {}, async ({ page }) => {
      // Ausnahme: Farouks Text zu Stufen und Überweisungshinweis (17.11.2026)
      const text = await page.evaluate(() => { document.querySelectorAll('.tiers .is-free, .support-note').forEach((e) => e.remove()); return document.body.innerText; });
      assert.doesNotMatch(text, /spend/i);
    });
  });

  test(`headings: ${path}`, async () => {
    await withPage(path, {}, async ({ page }) => {
      // Startseite: h1 (Wortmarke) im Intro; Unterseiten: genau ein sichtbares h1 im ersten Abschnitt
      assert.equal(await page.$$eval('main h1', (h) => h.length), 1);
      const skip = path === '/' ? 'section:not(#intro)' : 'section:not(:first-child)';
      const res = await page.$$eval(`main > ${skip}`, (s) => s.map((x) => ({
        id: x.id, n: x.querySelectorAll('h2').length, label: x.querySelector('h2')?.classList.contains('label'),
        first: x.querySelector('h1,h2,h3,h4')?.tagName,
      })));
      for (const r of res) {
        assert.equal(r.n, 1, `#${r.id}: ${r.n} h2`);
        assert.ok(r.label, `#${r.id}: h2 ist nicht das Abschnitts-Label`);
        assert.equal(r.first, 'H2', `#${r.id}: erste Überschrift ${r.first}`);
      }
      const skips = await page.$$eval('main h1, main h2, main h3, main h4', (hs) => {
        const out = []; let prev = 1;
        for (const h of hs) { const l = +h.tagName[1]; if (l > prev + 1) out.push(h.textContent.trim()); prev = l; }
        return out;
      });
      assert.deepEqual(skips, []);
    });
  });

  test(`no placeholder links: ${path}`, async () => {
    await withPage(path, {}, async ({ page }) => {
      assert.equal(await page.$$eval('a[href="#"]', (a) => a.length), 0);
      // Einzige erlaubte Platzhalter: Simone auf „Über uns“, bis Foto und Text da sind
      assert.equal(await page.$$eval('.is-placeholder:not(#simone .is-placeholder)', (e) => e.length), 0);
      assert.doesNotMatch(await page.evaluate(() => document.body.textContent), /liefert Farouk/);
    });
  });
}

test('vita links', async () => {
  await withPage('/ueber-uns.html', {}, async ({ page }) => {
    const links = await page.$$eval('#vita .vita-links a', (a) => a.map((x) => x.href));
    assert.deepEqual(links, ['https://www.filmmakers.eu/de/actors/farouk-el-khalili/video/30141', 'https://agenturfrehse.com/schauspieler/farouk-el-khalili/']);
  });
});

test('noindex, robots.txt und Favicon', async () => {
  const { readFile } = await import('node:fs/promises');
  const root = new URL('../public/', import.meta.url);
  const pages = ['index.html', 'produktionen.html', 'dem-schweigen-so-nah.html', 'ueber-uns.html', 'impressum.html', 'datenschutz.html',
    'fr/index.html', 'fr/productions.html', 'fr/dem-schweigen-so-nah.html', 'fr/a-propos.html',
    'en/index.html', 'en/productions.html', 'en/dem-schweigen-so-nah.html', 'en/about.html'];
  for (const f of pages) {
    const h = await readFile(new URL(f, root), 'utf8');
    assert.match(h, /<meta name="robots" content="noindex">/, f);
    assert.match(h, /<link rel="icon" href="\/?favicon.ico"/, f);
  }
  assert.match(await readFile(new URL('robots.txt', root), 'utf8'), /User-agent: \*/);
  assert.match(await readFile(new URL('_headers', root), 'utf8'), /X-Robots-Tag: noindex/);
  for (const f of ['favicon.ico', 'apple-touch-icon.png', 'img/icon-192.png']) {
    const r = await fetch(srv.url + '/' + f);
    assert.equal(r.status, 200, f);
  }
});
