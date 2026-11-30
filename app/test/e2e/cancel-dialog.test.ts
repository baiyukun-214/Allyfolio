import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, type Browser } from 'playwright';
import { fixtureServer } from './helpers.ts';

const pub = new URL('../../public/', import.meta.url);
const pageHtml = readFileSync(new URL('../fixtures/cancel-dialog.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('../../public/app.js', import.meta.url));
const css = readFileSync(new URL('../../public/app.css', import.meta.url));

let srv: Awaited<ReturnType<typeof fixtureServer>>, browser: Browser;
const posts: string[] = [];
const gets: string[] = [];

before(async () => {
  srv = await fixtureServer({
    '/billing': pageHtml,
    '/static/app.js': (req, res) => { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }); res.end(js); },
    '/static/app.css': (req, res) => { res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' }); res.end(css); },
    '/cancel': (req, res) => {
      if (req.method === 'POST') {
        let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { posts.push(b); res.writeHead(200, { 'content-type': 'text/plain' }); res.end('cancelled'); });
        return;
      }
      res.writeHead(405); res.end();
    },
    '/app/billing/cancel': (req, res) => { gets.push(req.method!); res.writeHead(200, { 'content-type': 'text/plain' }); res.end('fallback'); },
  });
  browser = await chromium.launch();
});
after(async () => { await browser.close(); srv.server.close(); });

async function open() {
  const page = await browser.newPage();
  await page.goto(`${srv.base}/billing`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!(window as any).document.querySelector('[data-open-dialog]') && 'showModal' in HTMLDialogElement.prototype);
  return page;
}

test('clicking Cancel subscription opens the confirmation dialog and does not submit cancel', async () => {
  posts.length = 0; gets.length = 0;
  const page = await open();
  const dialog = page.locator('#cancel-sub-dialog');
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), false);
  await page.locator('#cancel-sub-open').click();
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), true);
  assert.match(await dialog.locator('#cancel-sub-title').innerText(), /Cancel this subscription\?/);
  assert.match(await dialog.locator('#cancel-sub-desc').innerText(), /23 Dec 2026/);
  assert.equal(await dialog.getAttribute('role'), 'dialog');
  assert.equal(await dialog.getAttribute('aria-modal'), 'true');
  await page.waitForTimeout(200);
  assert.equal(posts.length, 0);
  assert.equal(gets.length, 0);
  await page.close();
});

test('Keep subscription, backdrop and Escape close the dialog without cancelling', async () => {
  posts.length = 0; gets.length = 0;
  const page = await open();
  const dialog = page.locator('#cancel-sub-dialog');
  await page.locator('#cancel-sub-open').click();
  await page.getByRole('button', { name: 'Keep subscription' }).click();
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), false);
  assert.equal(posts.length, 0); assert.equal(gets.length, 0);

  await page.locator('#cancel-sub-open').click();
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), true);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), false);
  assert.equal(posts.length, 0); assert.equal(gets.length, 0);

  await page.locator('#cancel-sub-open').click();
  // Click the dialog element itself (the backdrop area of <dialog>).
  await dialog.evaluate((el: HTMLDialogElement) => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  assert.equal(await dialog.evaluate((el: HTMLDialogElement) => el.open), false);
  assert.equal(posts.length, 0); assert.equal(gets.length, 0);
  await page.close();
});

test('Yes, cancel subscription submits the cancel request once and shows a loading state', async () => {
  posts.length = 0; gets.length = 0;
  const page = await open();
  await page.locator('#cancel-sub-open').click();
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/cancel')),
    page.getByRole('button', { name: 'Yes, cancel subscription' }).click(),
  ]);
  assert.equal(req.method(), 'POST');
  await page.waitForFunction(() => document.body.textContent?.includes('cancelled') || document.querySelector('[data-dialog-submit]')?.getAttribute('aria-busy') === 'true');
  // The page may already have navigated; either way only one POST is recorded.
  await page.waitForTimeout(200);
  assert.equal(posts.length, 1);
  assert.match(posts[0], /_csrf=test/);
  assert.equal(gets.length, 0);
  await page.close();
});
