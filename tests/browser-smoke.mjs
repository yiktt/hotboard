import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.woff2', 'font/woff2'],
]);

let server;
let origin;
let browser;

before(async () => {
  server = createServer(async (request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end('Bad request');
      return;
    }

    const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1);
    const filePath = resolve(root, relativePath);
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }

    try {
      const body = await readFile(filePath);
      response.writeHead(200, {
        'content-type': contentTypes.get(extname(filePath)) || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      response.end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
  const launchOptions = { headless: true };
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) {
    launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  }
  browser = await chromium.launch(launchOptions);
});

after(async () => {
  await browser?.close();
  if (server?.listening) await new Promise(resolveClose => server.close(resolveClose));
});

const codelifeSourceIds = new Map([
  ['KqndgxeLl9', 'weibo'],
  ['mproPpoq6O', 'zhihu'],
  ['Jb0vmloB1G', 'baidu'],
]);

function codelifeItems(id) {
  return Array.from({ length: 16 }, (_, index) => ({
    title: id === 'weibo' && [1, 14].includes(index)
      ? `Needle headline ${index + 1}`
      : `${id} headline ${index + 1}`,
    hotValue: 1000 - index,
    link: `https://example.test/${id}/${index + 1}`,
  }));
}

function jsonResponse(body, status = 200) {
  return {
    status,
    contentType: 'application/json; charset=utf-8',
    headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify(body),
  };
}

async function mockExternal(route, failedIds) {
  const url = new URL(route.request().url());
  if (url.hostname === 'api.codelife.cc') {
    const sourceId = url.searchParams.get('id') || 'unknown';
    const id = codelifeSourceIds.get(sourceId) || sourceId;
    if (failedIds.has(id)) {
      await route.fulfill({ status: 503, body: 'Deterministic test failure' });
      return;
    }
    await route.fulfill(jsonResponse({
      code: 200,
      data: codelifeItems(id),
    }));
    return;
  }

  if (url.hostname === 'hn.algolia.com') {
    await route.fulfill(jsonResponse({
      hits: [{ title: 'Hacker News headline', points: 90, url: 'https://example.test/hn' }],
    }));
    return;
  }

  if (url.hostname === 'dev.to') {
    await route.fulfill(jsonResponse([
      { title: 'dev.to headline', positive_reactions_count: 30, url: 'https://example.test/devto' },
    ]));
    return;
  }

  if (url.hostname === 'cors.redoc.ly') {
    const path = url.pathname;
    if (path.includes('itunes.apple.com')) {
      await route.fulfill(jsonResponse({
        feed: {
          entry: [{
            'im:name': { label: 'App Store headline' },
            id: { label: 'https://example.test/appstore' },
          }],
        },
      }));
      return;
    }
    if (path.includes('getdaytrends.com')) {
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: '<table id="trends"><tr><th class="pos">1</th><td class="main"><a>Test X trend</a></td></tr></table>',
      });
      return;
    }
    if (path.includes('movie.douban.com')) {
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: '<h2>豆瓣新片榜</h2><div class="article"><div class="item"><div class="pl2"><a title="Douban headline" href="https://example.test/douban">Douban headline</a></div><span class="rating_nums">8.0</span></div></div>',
      });
      return;
    }
    if (path.includes('top.news.sina.com.cn')) {
      await route.fulfill({
        status: 200,
        contentType: 'text/plain; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ data: [{ title: 'Sina headline', top_num: '1', url: 'https://example.test/sina' }] }),
      });
      return;
    }
    if (path.includes('m.163.com')) {
      await route.fulfill(jsonResponse({
        data: { list: [{ title: 'Netease headline', url: 'https://example.test/netease' }] },
      }));
      return;
    }
    if (path.includes('cache.thepaper.cn')) {
      await route.fulfill(jsonResponse({
        data: { hotNews: [{ name: 'The Paper headline', link: 'https://example.test/thepaper' }] },
      }));
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/rss+xml; charset=utf-8',
      headers: { 'access-control-allow-origin': '*' },
      body: '<rss version="2.0"><channel><item><title>RSS headline</title><link>https://example.test/rss</link></item></channel></rss>',
    });
    return;
  }

  await route.abort('blockedbyclient');
}

async function openApp({ viewport = { width: 1280, height: 900 }, colorScheme = 'light', failedIds = new Set(), initScript, hasTouch = false } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, hasTouch });
  context.setDefaultTimeout(8000);
  await context.route('https://**/*', route => mockExternal(route, failedIds));
  if (initScript) await context.addInitScript(initScript);
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error));
  await page.goto(origin, { waitUntil: 'load' });
  return { context, page, pageErrors };
}

async function waitForLoadedCard(page, selector = '#grid-hot .rk-t') {
  await page.waitForFunction(selectorText => {
    const link = document.querySelector(selectorText);
    return link && link.offsetHeight > 0 && link.textContent.trim();
  }, selector, { timeout: 15000 });
}

test('starts without IntersectionObserver and follows the dark system theme when storage is denied', { timeout: 30000 }, async () => {
  const { context, page, pageErrors } = await openApp({
    colorScheme: 'dark',
    initScript: () => {
      delete window.IntersectionObserver;
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() { throw new DOMException('Storage access denied', 'SecurityError'); },
      });
    },
  });
  try {
    await waitForLoadedCard(page);
    assert.deepEqual(pageErrors, []);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');

    const themeButton = page.locator('#btn-theme');
    await themeButton.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await themeButton.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    assert.deepEqual(pageErrors, []);
  } finally {
    await context.close();
  }
});

test('clearing search restores a previously folded category', { timeout: 30000 }, async () => {
  const { context, page } = await openApp();
  try {
    await page.locator('.cat-label[data-cat="hot"] .cat-toggle').click();
    await page.locator('#grid-hot').waitFor({ state: 'attached' });
    assert.equal(await page.locator('#grid-hot').evaluate(grid => grid.classList.contains('folded')), true);

    await page.locator('#q').fill('needle');
    await page.waitForFunction(() => document.body.classList.contains('searching')
      && [...document.querySelectorAll('#grid-hot .rk-t')]
        .some(link => link.textContent.includes('Needle headline 2')), null, { timeout: 8000 });
    assert.equal(await page.locator('#grid-hot').evaluate(grid => grid.classList.contains('folded')), false);

    await page.locator('#q-clr').click();
    assert.equal(await page.locator('#grid-hot').evaluate(grid => grid.classList.contains('folded')), true);
    assert.equal(await page.locator('.cat-label[data-cat="hot"] .cat-toggle').getAttribute('aria-expanded'), 'false');
  } finally {
    await context.close();
  }
});

test('failure-banner dismissal remains effective after switching tabs', { timeout: 30000 }, async () => {
  const { context, page } = await openApp({ failedIds: new Set(['weibo', 'zhihu', 'baidu']) });
  try {
    await page.locator('#tabs [data-cat="hot"]').click();
    await page.locator('#src-alert').waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('#src-alert-close').click();
    assert.equal(await page.locator('#src-alert').isVisible(), false);

    await page.locator('#tabs [data-cat="tech"]').click();
    await page.waitForFunction(() => document.querySelector('#grid-tech .rk-t')?.textContent.trim());
    assert.equal(await page.locator('#src-alert').isVisible(), false);
  } finally {
    await context.close();
  }
});

test('mobile failure-banner close control remains a 44px touch target', { timeout: 30000 }, async () => {
  const { context, page } = await openApp({
    viewport: { width: 390, height: 900 },
    hasTouch: true,
    failedIds: new Set(['weibo', 'zhihu', 'baidu']),
  });
  try {
    await page.locator('#src-alert').waitFor({ state: 'visible', timeout: 15000 });
    const close = page.locator('#src-alert-close');
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const box = await close.boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, `close control should be at least 44px at ${width}px, got ${box?.width}x${box?.height}`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    }
    await close.tap();
    await page.locator('#src-alert').waitFor({ state: 'hidden' });
  } finally {
    await context.close();
  }
});

test('mobile ticker label and ranked-link targets remain usable at 320px and 390px', { timeout: 30000 }, async () => {
  const { context, page } = await openApp({ viewport: { width: 320, height: 900 } });
  try {
    await waitForLoadedCard(page);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const tickerLabel = page.locator('.tk-label span').nth(1);
      await tickerLabel.waitFor({ state: 'attached' });
      const labelStyle = await tickerLabel.evaluate(element => ({
        display: getComputedStyle(element).display,
        width: element.getBoundingClientRect().width,
        text: element.innerText.trim(),
      }));
      assert.notEqual(labelStyle.display, 'none');
      assert.ok(labelStyle.width > 0, `ticker label should be visible at ${width}px`);
      assert.equal(labelStyle.text, '实时热点');

      const dotStyle = await page.locator('.tk-label .dot').evaluate(element => ({
        display: getComputedStyle(element).display,
        width: element.getBoundingClientRect().width,
        height: element.getBoundingClientRect().height,
      }));
      assert.notEqual(dotStyle.display, 'none');
      assert.ok(dotStyle.width > 0 && dotStyle.height > 0, `ticker dot should be visible at ${width}px`);

      const targets = await page.evaluate(() => {
        const selectors = ['#q', '#tabs [data-cat="hot"]', '#grid-hot .card-refresh', '#grid-hot .rk-t'];
        return selectors.flatMap(selector => [...document.querySelectorAll(selector)])
          .map(element => ({ selector: element.matches('.rk-t') ? '.rk-t' : element.id || element.className, height: Math.round(element.getBoundingClientRect().height) }));
      });
      assert.ok(targets.length > 10, `expected rendered controls and ranked links at ${width}px`);
      for (const target of targets) {
        assert.ok(target.height >= 44, `${target.selector} should be at least 44px tall at ${width}px, got ${target.height}px`);
      }
    }
  } finally {
    await context.close();
  }
});

test('floating-button focus stays visible and reduced-motion scrolling is immediate', { timeout: 30000 }, async () => {
  const { context, page } = await openApp({ viewport: { width: 1280, height: 720 } });
  try {
    await page.locator('#tabs [data-cat="hot"]').click();
    await page.locator('#grid-hot .rk-t').first().waitFor({ state: 'visible' });
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await page.waitForFunction(() => window.scrollY > 420, null, { timeout: 3000 });
    await page.waitForFunction(() => document.querySelector('#f-top').classList.contains('show'), null, { timeout: 3000 });
    await page.locator('#f-top').focus();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    const focusedFloatIsVisible = await page.waitForFunction(() => {
      const button = document.querySelector('#f-top');
      return document.activeElement === button
        && button.classList.contains('show')
        && Number(getComputedStyle(button).opacity) > 0.9;
    }, null, { timeout: 3000 });
    assert.ok(focusedFloatIsVisible);
    await page.locator('#f-top').evaluate(button => button.blur());
    await page.waitForFunction(() => !document.querySelector('#f-top').classList.contains('show'), null, { timeout: 3000 });

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => document.querySelector('#f-bottom').classList.contains('show'), null, { timeout: 3000 });
    await page.locator('#f-bottom').focus();
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const focusedBottomIsVisible = await page.waitForFunction(() => {
      const button = document.querySelector('#f-bottom');
      return document.activeElement === button
        && button.classList.contains('show')
        && Number(getComputedStyle(button).opacity) > 0.9;
    }, null, { timeout: 3000 });
    assert.ok(focusedBottomIsVisible);
    await page.locator('#f-bottom').evaluate(button => button.blur());
    await page.waitForFunction(() => !document.querySelector('#f-bottom').classList.contains('show'), null, { timeout: 3000 });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => {
      window.__scrollCalls = [];
      const originalScrollTo = window.scrollTo.bind(window);
      window.scrollTo = (...args) => {
        window.__scrollCalls.push(args[0]);
        return originalScrollTo(...args);
      };
      window.scrollTo({ top: 900, behavior: 'instant' });
    });
    await page.locator('#f-top.show').waitFor({ state: 'visible' });
    await page.locator('#f-top').click();
    const lastScroll = await page.evaluate(() => window.__scrollCalls.at(-1));
    assert.notEqual(lastScroll?.behavior, 'smooth');
  } finally {
    await context.close();
  }
});

test('without IntersectionObserver cards still reveal and load in viewport', { timeout: 30000 }, async () => {
  const { context, page, pageErrors } = await openApp({
    initScript: () => { delete window.IntersectionObserver; },
  });
  try {
    await waitForLoadedCard(page);
    const visible = await page.evaluate(() => [...document.querySelectorAll('.card')]
      .filter(card => card.getBoundingClientRect().top < innerHeight && card.getBoundingClientRect().bottom > 0)
      .map(card => ({ in: card.classList.contains('in'), opacity: Number(getComputedStyle(card).opacity) })));
    assert.ok(visible.length > 0);
    assert.ok(visible.every(card => card.in && card.opacity > 0.9), '视口内卡片应显现');
    assert.deepEqual(pageErrors, []);
  } finally {
    await context.close();
  }
});

test('switching and unfolding categories reveals newly visible cards', { timeout: 30000 }, async () => {
  const { context, page, pageErrors } = await openApp({
    /* IntersectionObserver 存在但不回调，验证 revealInView 兜底 */
    initScript: () => {
      window.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    },
  });
  try {
    await page.locator('#tabs [data-cat="tech"]').click();
    await page.waitForFunction(() => {
      const cards = [...document.querySelectorAll('#grid-tech .card')].filter(card => card.getBoundingClientRect().top < innerHeight);
      return cards.length > 0 && cards.every(card => card.classList.contains('in'));
    }, null, { timeout: 10000 });
    const techToggle = page.locator('.cat-label[data-cat="tech"] .cat-toggle');
    await techToggle.click();
    await page.waitForFunction(() => document.querySelector('#grid-tech').classList.contains('folded'));
    await page.evaluate(() => document.querySelectorAll('#grid-tech .card').forEach(card => card.classList.remove('in')));
    await techToggle.click();
    await page.waitForFunction(() => {
      const cards = [...document.querySelectorAll('#grid-tech .card')].filter(card => card.getBoundingClientRect().top < innerHeight);
      return cards.length > 0 && cards.every(card => card.classList.contains('in'));
    }, null, { timeout: 10000 });
    assert.deepEqual(pageErrors, []);
  } finally {
    await context.close();
  }
});

test('folding all categories hides the bottom floating button', { timeout: 30000 }, async () => {
  const { context, page } = await openApp();
  try {
    await waitForLoadedCard(page);
    await page.evaluate(() => document.querySelectorAll('.cat-toggle').forEach(button => button.click()));
    await page.waitForFunction(() => {
      const button = document.querySelector('#f-bottom');
      return !button.classList.contains('show') && button.tabIndex === -1;
    }, null, { timeout: 5000 });
    await page.evaluate(() => document.querySelectorAll('.cat-toggle').forEach(button => button.click()));
    await page.waitForFunction(() => document.querySelector('#f-bottom').classList.contains('show'), null, { timeout: 5000 });
  } finally {
    await context.close();
  }
});
