/* 零依赖状态测试：用最小 DOM 桩在 Node 中运行 hot.js，验证地区切换、加载队列与缓存 / 失败状态。
   不访问网络：fetch 由测试逐个放行响应，定时器与动画帧走虚拟时钟。运行：node --test tests/hotboard.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/* 末尾追加一行导出内部句柄，仅供测试观察状态；发布文件本身不变 */
const source = readFileSync(join(root, 'hot.js'), 'utf8') + '\n;return { SOURCES, cardMap, enqueueLoad, isStale, refreshAll };';

/* 最小元素桩：不解析 HTML，仅按选择器的首个类名 / 标签名在自己的 innerHTML（为空则取上级）中查找 */
function element(tag = 'div', parent = null){
  const classes = new Set(), found = new Map(), listeners = {};
  let html = '', text = '';
  const content = () => html || (parent ? parent._content() : '');
  return {
    _content: content,
    tagName: tag.toUpperCase(), dataset: {}, style: { setProperty(){}, removeProperty(){} },
    hidden: false, value: '', tabIndex: 0, href: '',
    get className(){ return [...classes].join(' '); },
    set className(value){ classes.clear(); String(value).split(/\s+/).filter(Boolean).forEach(name => classes.add(name)); },
    get innerHTML(){ return html; },
    set innerHTML(value){ html = String(value); found.clear(); },
    get textContent(){ return text; },
    set textContent(value){ text = String(value); },
    get lastElementChild(){ return this.querySelector('*'); },
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      contains: name => classes.has(name),
      toggle(name, force){ const on = force === undefined ? !classes.has(name) : force; on ? classes.add(name) : classes.delete(name); return on; },
    },
    querySelector(selector){
      const lead = selector.split(/\s+/)[0];
      const source = content();
      const hit = !source || lead === '*' || (lead.startsWith('.') ? source.includes(lead.slice(1)) : source.includes('<' + lead));
      if (!hit) return null;
      if (!found.has(selector)) found.set(selector, element(lead, this));
      return found.get(selector);
    },
    querySelectorAll: () => [], children: [],
    addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type){ (listeners[type] ?? []).forEach(handler => handler({ preventDefault(){} })); },
    setAttribute(){}, removeAttribute(){}, getAttribute: () => null,
    appendChild(){}, prepend(){}, remove(){}, focus(){}, closest: () => null, contains: () => false,
    getClientRects: () => [], getBoundingClientRect: () => ({ top: 0, bottom: 0 }),
  };
}

function createDocument(){
  const found = new Map(), listeners = {};
  return {
    hidden: false, readyState: 'complete', activeElement: null,
    documentElement: element('html'), body: element('body'),
    querySelector(selector){
      if (!found.has(selector)) found.set(selector, element(selector));
      return found.get(selector);
    },
    querySelectorAll: () => [],
    createElement: tag => element(tag),
    addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type){ (listeners[type] ?? []).forEach(handler => handler({})); },
  };
}

function createWindow(){
  const listeners = {};
  const win = {
    innerHeight: 900, scrollY: 0, location: { origin: 'https://hotboard.test' },
    matchMedia: () => ({ matches: false, addEventListener(){} }),
    scrollTo(){},
    addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type){ (listeners[type] ?? []).forEach(handler => handler({})); },
  };
  win.parent = win;
  return win;
}

function createStorage(){
  const map = new Map();
  return {
    get length(){ return map.size; },
    key: index => [...map.keys()][index] ?? null,
    getItem: key => map.has(key) ? map.get(key) : null,
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: key => { map.delete(key); },
  };
}

/* 虚拟时钟：时间只在 advance() 时前进，按到期顺序执行定时器，每步后让微任务与动画帧落定 */
function createClock(){
  let now = 0, nextId = 1;
  const timers = new Map(), frames = new Map();
  const settle = async () => {
    for (let i = 0; i < 4; i++){
      await new Promise(done => setImmediate(done));
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(handler => handler());
    }
  };
  const advance = async ms => {
    const end = now + ms;
    for (;;){
      const due = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      now = due[1].at;
      if (due[1].interval) due[1].at += due[1].interval; else timers.delete(due[0]);
      due[1].handler();
      await settle();
    }
    now = end;
    await settle();
  };
  const schedule = (handler, delay, interval) => {
    const id = nextId++;
    timers.set(id, { handler, at: now + (delay > 0 ? delay : 0), interval });
    return id;
  };
  return {
    now: () => now,
    advance,
    setTimeout: (handler, delay) => schedule(handler, delay, 0), clearTimeout: id => timers.delete(id),
    setInterval: (handler, delay) => schedule(handler, delay, delay), clearInterval: id => timers.delete(id),
    requestAnimationFrame: handler => { const id = nextId++; frames.set(id, handler); return id; },
    cancelAnimationFrame: id => frames.delete(id),
  };
}

/* 可控 fetch：请求后挂起，直到测试放行某个请求（成功返回体或失败原因） */
function createFetch(){
  const calls = [];
  const fetch = (url, options) => new Promise((resolve, reject) => { calls.push({ url, options, resolve, reject }); });
  const reply = async (index, body, failure) => {
    assert.ok(calls[index], `第 ${index} 个请求尚未发出`);
    if (failure) calls[index].reject(failure);
    else calls[index].resolve({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
    await new Promise(done => setImmediate(done));
  };
  return { fetch, calls, reply };
}

function loadApp(){
  const clock = createClock(), net = createFetch(), window = createWindow(), document = createDocument();
  const names = ['window', 'document', 'sessionStorage', 'localStorage', 'fetch', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
    'requestAnimationFrame', 'cancelAnimationFrame', 'IntersectionObserver', 'matchMedia', 'performance', 'console', 'HTMLElement'];
  const values = [window, document, createStorage(), createStorage(), net.fetch, clock.setTimeout, clock.clearTimeout, clock.setInterval, clock.clearInterval,
    clock.requestAnimationFrame, clock.cancelAnimationFrame, class { observe(){} unobserve(){} }, () => ({ matches: false, addEventListener(){} }),
    { now: clock.now }, { ...console, warn(){} }, class {}];
  return { ...new Function(...names, source)(...values), clock, net, window, document, session: values[2] };
}

/* 各数据源的成功返回体 */
const feed = (...titles) => ({ code: 200, data: titles.map(title => ({ title, hotValue: 1, link: `https://example.test/${encodeURIComponent(title)}` })) });
const apps = name => ({ feed: { entry: [{ 'im:name': { label: name }, id: { label: `https://apps.apple.com/x/app` } }] } });
const offline = () => new TypeError('Failed to fetch');
const cardOf = (app, id) => app.cardMap.get(id);
const bodyOf = card => card.querySelector('.card-bd').innerHTML;
/* 有缓存时 loadCard 先渲染缓存（等待一帧）再发请求，放行响应前需让这一帧落定 */
const settle = app => app.clock.advance(0);

test('地区切换后，旧地区的在途响应不会写入新地区缓存或上屏', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'appstore');
  const card = cardOf(app, 'appstore');
  const first = app.enqueueLoad(src, card, {});
  await app.clock.advance(0);
  assert.equal(src._state, 'loading');
  assert.match(app.net.calls[0].url, /itunes\.apple\.com\/us\//);

  const select = card.querySelector('.region-select');
  select.value = 'jp';
  select.dispatch('change');
  assert.equal(card.querySelector('.psub').textContent, '热门免费应用 · 日本');
  assert.match(bodyOf(card), /class="sk"/, '旧地区内容应立即下架');

  /* 旧请求在去抖窗口内返回 */
  await app.net.reply(0, apps('US App'));
  await app.clock.advance(0);
  assert.equal((await first).superseded, true);
  assert.equal(app.session.getItem('hotboard-cache-v1:appstore:jp'), null, '旧地区数据不得写入新地区缓存');
  assert.equal(app.session.getItem('hotboard-cache-v1:appstore:us'), null, '已被抢占的响应也不应落盘');
  assert.doesNotMatch(bodyOf(card), /US App/);

  await app.clock.advance(349);
  assert.equal(app.net.calls.length, 1, '去抖未到期不发请求');
  await app.clock.advance(1);
  assert.equal(app.net.calls.length, 2);
  assert.match(app.net.calls[1].url, /itunes\.apple\.com\/jp\//);
  await app.net.reply(1, apps('JP App'));
  await app.clock.advance(0);
  assert.equal(JSON.parse(app.session.getItem('hotboard-cache-v1:appstore:jp')).items[0].title, 'JP App');
  assert.match(bodyOf(card), /JP App/);
  assert.equal(src._state, 'loaded');
});

test('连续切换地区只请求最终选择，去抖窗口内的手动刷新会接管地区任务', async () => {
  const app = loadApp();
  const select = cardOf(app, 'x').querySelector('.region-select');
  for (const [region, wait] of [['japan', 150], ['korea', 150], ['brazil', 0]]){
    select.value = region;
    select.dispatch('change');
    await app.clock.advance(wait);
  }
  assert.equal(app.net.calls.length, 0);
  await app.clock.advance(349);
  assert.equal(app.net.calls.length, 0, '只以最后一次选择为准重新计时');
  await app.clock.advance(1);
  assert.equal(app.net.calls.length, 1);
  assert.match(app.net.calls[0].url, /getdaytrends\.com\/brazil\//);

  const appStore = app.SOURCES.find(s => s.id === 'appstore');
  const card = cardOf(app, 'appstore');
  card.querySelector('.region-select').value = 'jp';
  card.querySelector('.region-select').dispatch('change');
  await app.clock.advance(100);
  card.querySelector('.card-refresh').dispatch('click');
  assert.equal(app.net.calls.length, 2);
  assert.match(app.net.calls[1].url, /itunes\.apple\.com\/jp\//);
  await app.clock.advance(350);
  assert.equal(app.net.calls.length, 2, '原地区任务已被手动刷新取代，不再重复请求');
  assert.equal(appStore._state, 'loading');
});

test('排队中未开始的旧地区任务，在切换后不会发出请求', async () => {
  const app = loadApp();
  /* 先用 6 个榜单占满并发槽位，让 App Store 的任务停留在队列中 */
  app.SOURCES.filter(s => s.cid).slice(0, 6).forEach(src => app.enqueueLoad(src, cardOf(app, src.id), {}));
  const src = app.SOURCES.find(s => s.id === 'appstore');
  const queued = app.enqueueLoad(src, cardOf(app, 'appstore'), {});
  assert.equal(src._state, 'queued');
  assert.equal(app.net.calls.length, 6);

  const select = cardOf(app, 'appstore').querySelector('.region-select');
  select.value = 'gb';
  select.dispatch('change');
  assert.equal((await queued).superseded, true, '排队中的旧任务应立即让位');
  for (let i = 0; i < 6; i++) await app.net.reply(i, feed('头条'));
  await app.clock.advance(0);
  assert.equal(app.net.calls.length, 6, '空出的槽位不会用来发旧地区请求');
  await app.clock.advance(350);
  assert.equal(app.net.calls.length, 7);
  assert.match(app.net.calls[6].url, /itunes\.apple\.com\/gb\//);
});

test('刷新失败但仍在展示缓存或上次数据时，标记为失败并在恢复联网后补刷', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'weibo');
  const card = cardOf(app, src.id);
  const ptime = () => card.querySelector('.ptime').textContent;
  app.enqueueLoad(src, card, {});
  await app.net.reply(0, feed('旧头条'));
  await app.clock.advance(0);
  assert.equal(src._state, 'loaded');
  assert.equal(app.isStale(src), false);

  /* 有缓存：刷新失败后继续展示缓存 */
  app.enqueueLoad(src, card, { force: true });
  await settle(app);
  await app.net.reply(1, null, offline());
  await app.clock.advance(0);
  assert.equal(src._state, 'loaded');
  assert.equal(app.isStale(src), true);
  assert.match(ptime(), /^缓存 · /);
  assert.match(bodyOf(card), /旧头条/);

  /* 无缓存：继续展示上次成功数据 */
  app.session.removeItem('hotboard-cache-v1:weibo');
  app.enqueueLoad(src, card, { force: true });
  await settle(app);
  await app.net.reply(2, null, offline());
  await app.clock.advance(0);
  assert.match(ptime(), /^上次数据 · /);
  assert.equal(app.isStale(src), true);

  app.window.dispatch('online');
  await settle(app);
  assert.equal(app.net.calls.length, 4, '恢复联网应立即补刷仍在展示旧数据的榜单');
  await app.net.reply(3, feed('新头条'));
  await app.clock.advance(0);
  assert.equal(app.isStale(src), false);
  assert.match(bodyOf(card), /新头条/);
});

test('多个榜单展示旧数据时弹出失败汇总，重试会补刷这些榜单', async () => {
  const app = loadApp();
  const alert = app.document.querySelector('#src-alert');
  const sources = ['weibo', 'zhihu', 'baidu'].map(id => app.SOURCES.find(s => s.id === id));
  sources.forEach(src => app.enqueueLoad(src, cardOf(app, src.id), {}));
  for (let i = 0; i < 3; i++) await app.net.reply(i, feed('头条'));
  await app.clock.advance(0);
  assert.equal(alert.hidden, true);

  sources.forEach(src => app.enqueueLoad(src, cardOf(app, src.id), { force: true }));
  await settle(app);
  for (let i = 3; i < 6; i++) await app.net.reply(i, null, offline());
  await app.clock.advance(0);
  assert.equal(alert.hidden, false);
  assert.match(app.document.querySelector('#src-alert-text').textContent, /^3 个榜单数据源暂时不可用/);

  app.document.querySelector('#src-retry').dispatch('click');
  await settle(app);
  assert.equal(app.net.calls.length, 9, '重试应覆盖全部仍在展示旧数据的榜单');
  for (let i = 6; i < 9; i++) await app.net.reply(i, feed('新头条'));
  await app.clock.advance(0);
  assert.equal(alert.hidden, true);
  assert.equal(app.SOURCES.every(src => !app.isStale(src)), true);
});

test('恢复联网时若已有刷新在进行，待其结束后补刷仍失败的榜单', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'weibo');
  const card = cardOf(app, src.id);
  app.enqueueLoad(src, card, {});
  await app.net.reply(0, feed('旧头条'));
  await app.clock.advance(0);
  app.enqueueLoad(src, card, { force: true });
  await settle(app);
  await app.net.reply(1, null, offline());
  await app.clock.advance(0);
  assert.equal(app.isStale(src), true);

  const running = app.refreshAll(true, true, true);
  await settle(app);
  assert.equal(app.net.calls.length, 3);
  app.window.dispatch('online');
  assert.equal(app.net.calls.length, 3, '刷新进行中不并发启动第二轮');
  await app.net.reply(2, null, offline());
  await app.clock.advance(0);
  await running;
  assert.equal(app.net.calls.length, 4, '本轮结束后应自动补刷');
  await app.net.reply(3, feed('新头条'));
  await app.clock.advance(0);
  assert.equal(app.isStale(src), false);
});

test('已知平台的 http 链接升级为 https，其余保持原样，脚本协议被拒绝', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'tieba');
  app.enqueueLoad(src, cardOf(app, src.id), {});
  await app.net.reply(0, { code: 200, data: [
    { title: '值得买', link: 'http://post.smzdm.com/p/abc/' },
    { title: '贴吧', link: 'http://tieba.baidu.com/hottopic/browse/hottopic?topic_id=1' },
    { title: '未知站点', link: 'http://example.org/a?b=1' },
    { title: '脚本协议', link: 'javascript:alert(1)' },
  ] });
  await app.clock.advance(0);
  const html = bodyOf(cardOf(app, src.id));
  assert.match(html, /href="https:\/\/post\.smzdm\.com\/p\/abc\/"/);
  assert.match(html, /href="https:\/\/tieba\.baidu\.com\/hottopic/);
  assert.match(html, /href="http:\/\/example\.org\/a\?b=1"/);
  assert.doesNotMatch(html, /javascript:/);
  assert.equal(JSON.parse(app.session.getItem('hotboard-cache-v1:tieba')).items.length, 3);
});
