const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../dist/open-library-new/browser');
const base = 'https://app.test/';
const types = {
  js: 'application/javascript',
  css: 'text/css',
  html: 'text/html',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  json: 'application/json',
  png: 'image/png',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
};

async function check(p) {
  const errors = [];
  p.setDefaultTimeout(10000);
  p.on('pageerror', (err) => errors.push(err.message));
  // Route all requests in memory, including the SPA fallback. No external API required.
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.href.startsWith(base)) {
      let file = path.resolve(root, u.pathname.slice(new URL(base).pathname.length) || 'index.html');
      if (!file.startsWith(root + path.sep)) return r.abort();
      if (!fs.existsSync(file) && !path.extname(file)) file = path.join(root, 'index.html');
      if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        errors.push(u.pathname);
        return r.abort();
      }
      return r.fulfill({
        path: file,
        contentType: types[path.extname(file).slice(1)] || 'application/octet-stream',
      });
    }
    if (u.hostname === 'openlibrary.org') {
      const author = u.searchParams.get('author');
      if (author === 'fail') return r.fulfill({ status: 503, json: {} });
      if (author === 'slow') await new Promise((r) => setTimeout(r, 1100));
      return r
        .fulfill({
          json: {
            docs:
              author === 'empty'
                ? []
                : [
                    {
                      key: '/works/OL1W',
                      title: author,
                      author_name: ['Ada'],
                      isbn: ['321'],
                      first_publish_year: 1970,
                      cover_i: 123,
                      subject: ['History'],
                      publisher: ['Demo'],
                    },
                  ],
            numFound: author === 'empty' ? 0 : 1,
            start: 0,
          },
        })
        .catch(() => {});
    }
    return r.fulfill({ status: 404, body: '' });
  });
  await p.goto(base);
  let input = p.getByRole('searchbox'),
    btn = (name) => p.getByRole('button', { name, exact: true });
  await input.fill('slow');
  await p.waitForTimeout(460);
  await input.fill('Fast');
  await p.getByText('Fast', { exact: true }).waitFor();
  await p.waitForTimeout(1000);
  assert.equal(await p.locator('.book-card strong').innerText(), 'Fast');
  assert.equal(await p.locator('.book-card img').getAttribute('src'), 'images/no-data.svg');
  await p.locator('.book-card').press('Enter');
  await p.getByText('321').waitFor();
  await btn('Add to Favorites').click();
  await btn('Close').click();
  await p.reload();
  await btn('Favorites (1)').click();
  await p.locator('.book-card').click();
  await btn('Remove from Favorites').click();
  await btn('Close').click();
  await p.getByText('No favorites yet').waitFor();
  await input.fill('empty');
  await p.getByText('No books found').waitFor();
  await input.fill('fail');
  await p.getByRole('alert').waitFor();
  await input.fill('Recovered');
  await p.locator('.book-card').waitFor();
  await input.fill('slow');
  await p.waitForTimeout(460);
  await input.fill('');
  await p.waitForTimeout(1150);
  await p.getByText('Search by author', { exact: true }).waitFor();
  await p.setViewportSize({ width: 375, height: 790 });
  await p.waitForTimeout(350);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 375);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 910 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await check(page);
    console.log('Production smoke test passed');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
