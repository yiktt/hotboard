/* 零依赖状态测试：用最小 DOM 桩在 Node 中运行 hot.js，验证地区切换、加载队列与缓存 / 失败状态。
   不访问网络：fetch 由测试逐个放行响应，定时器与动画帧走虚拟时钟。运行：node --test tests/hotboard.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/* 按页面顺序装载两个经典脚本，末尾导出句柄只用于状态测试。 */
const source = ['hot-data.js', 'hot.js'].map(file => readFileSync(join(root, file), 'utf8')).join('\n')
  + '\n;return { SOURCES, X_REGIONS, APP_REGIONS, cardMap, enqueueLoad, isStale, refreshAll, applySearch, setActiveTab, setGridFolded, buildTicker, renderCardData, clearCardData, revealInView, loadGridCards, fmtHot, searchSources, updateSourceAlert, loadNearViewport, floatCheck, flushOnlineRefresh, flushLoadAnnouncements, loadSource, get refreshAfterOnline(){ return refreshAfterOnline; } };';
const fixture = readFileSync(join(root, 'index.html'), 'utf8').split('<body>')[1].split('</body>')[0];
const decode = text => text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/* 仅实现页面使用的元素树、后代选择器和事件；布局仍交给浏览器验证。 */
function element(tag = 'div', ownerDocument = null){
  const classes = new Set(), listeners = {}, attrs = new Map(), children = [];
  let html = '', text = '';
  const el = {
    tagName: tag.toUpperCase(), ownerDocument, parentElement: null,
    dataset: {}, style: { setProperty(k, v){ this[k] = v; }, removeProperty(k){ delete this[k]; } },
    hidden: false, value: '', tabIndex: 0, href: '', open: false, id: '',
    get previousElementSibling(){ const siblings = this.parentElement?.children || []; return siblings[siblings.indexOf(this) - 1] || null; },
    get children(){ return children; },
    get firstElementChild(){ return children[0] || null; },
    get lastElementChild(){ return children.at(-1) || null; },
    get className(){ return [...classes].join(' '); },
    set className(value){ classes.clear(); String(value).split(/\s+/).filter(Boolean).forEach(name => classes.add(name)); },
    get innerHTML(){ return html; },
    set innerHTML(value){
      if (this.contains(ownerDocument?.activeElement)) ownerDocument.activeElement = null;
      children.forEach(child => { child.parentElement = null; });
      children.splice(0); text = ''; html = String(value); parseFragment(html, this);
    },
    get textContent(){ return text + children.map(child => child.textContent).join(''); },
    set textContent(value){ text = String(value); html = ''; children.splice(0); },
    _appendText(value){ text += decode(value); },
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      contains: name => classes.has(name),
      toggle(name, force){ const on = force === undefined ? !classes.has(name) : !!force; on ? classes.add(name) : classes.delete(name); return on; },
    },
    querySelector(selector){ return this.querySelectorAll(selector)[0] || null; },
    querySelectorAll(selector){
      const found = [];
      const visit = node => node.children.forEach(child => { if (matchesSelector(child, selector)) found.push(child); visit(child); });
      visit(this); return found;
    },
    addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type, event = {}){ (listeners[type] ?? []).forEach(handler => handler.call(this, { preventDefault(){}, target:this, ...event })); },
    setAttribute(name, value){
      value = String(value); attrs.set(name, value);
      if (name === 'class') this.className = value;
      if (name === 'id' || name === 'href' || name === 'value') this[name] = value;
      if (name === 'hidden') this.hidden = true;
      if (name.startsWith('data-')) this.dataset[name.slice(5)] = value;
    },
    removeAttribute(name){ attrs.delete(name); },
    getAttribute(name){ return attrs.get(name) ?? null; },
    appendChild(child){ child.remove(); children.push(child); child.parentElement = this; return child; },
    prepend(child){ child.remove(); children.unshift(child); child.parentElement = this; },
    remove(){ const siblings = this.parentElement?.children; if (siblings) siblings.splice(siblings.indexOf(this), 1); this.parentElement = null; },
    insertAdjacentHTML(position, fragment){ assert.equal(position, 'beforeend'); parseFragment(fragment, this); },
    focus(){ ownerDocument.activeElement = this; },
    blur(){ if (ownerDocument.activeElement === this) ownerDocument.activeElement = null; },
    closest(selector){ for (let node = this; node; node = node.parentElement) if (matchesSelector(node, selector)) return node; return null; },
    contains(other){ for (let node = other; node; node = node.parentElement) if (node === this) return true; return false; },
    scrollIntoView(){}, showModal(){ this.open = true; }, close(){ this.open = false; this.dispatch('close'); },
    getClientRects: () => [], getBoundingClientRect: () => ({ top:0, bottom:0, left:0, right:0 }),
  };
  return el;
}
function parseFragment(html, root){
  const stack = [root];
  for (const token of String(html).match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) || []){
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;
    if (token.startsWith('</')){
      const name = token.slice(2).match(/[\w-]+/)?.[0]?.toUpperCase();
      const at = stack.findLastIndex(node => node.tagName === name);
      if (at > 0) stack.length = at;
    }else if (token.startsWith('<')){
      const name = token.slice(1).match(/[\w-]+/)?.[0];
      if (!name) continue;
      const node = element(name, root.ownerDocument);
      for (const m of token.slice(1 + name.length, -1).matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) node.setAttribute(m[1], decode(m[2] ?? m[3] ?? m[4] ?? ''));
      stack.at(-1).appendChild(node);
      if (!/^(br|img|input|meta|link|hr)$/.test(name) && !token.endsWith('/>')) stack.push(node);
    }else stack.at(-1)._appendText(token);
  }
}
function matchesSimple(el, token){
  if (token === '*') return true;
  const attr = /\[([\w-]+)(?:=["']?([^\]"']+)["']?)?\]/g;
  for (const m of token.matchAll(attr)) if (el.getAttribute(m[1]) === null || (m[2] !== undefined && el.getAttribute(m[1]) !== m[2])) return false;
  token = token.replace(attr, '');
  const tag = token.match(/^[a-z][\w-]*/i)?.[0];
  if (tag && el.tagName !== tag.toUpperCase()) return false;
  for (const m of token.matchAll(/\.([\w-]+)/g)) if (!el.classList.contains(m[1])) return false;
  for (const m of token.matchAll(/#([\w-]+)/g)) if (el.id !== m[1]) return false;
  return true;
}
function matchesSelector(el, selector){
  return selector.split(',').some(part => {
    const bits = part.trim().split(/\s+/);
    if (!matchesSimple(el, bits.pop())) return false;
    let node = el;
    while (bits.length){
      const token = bits.pop(); node = node.parentElement;
      while (node && !matchesSimple(node, token)) node = node.parentElement;
      if (!node) return false;
    }
    return true;
  });
}
function createDocument(){
  const listeners = {};
  const doc = {
    hidden:false, readyState:'complete', activeElement:null,
    createElement: tag => element(tag, doc),
    querySelector(selector){ return this.documentElement.querySelector(selector); },
    querySelectorAll(selector){ return this.documentElement.querySelectorAll(selector); },
    addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type, event = {}){ (listeners[type] ?? []).forEach(handler => handler(event)); },
  };
  doc.documentElement = element('html', doc); doc.body = element('body', doc);
  doc.documentElement.appendChild(doc.body); doc.body.innerHTML = fixture;
  return doc;
}

function createWindow({ reducedMotion = false } = {}){
  const listeners = {};
  const matchMedia = query => ({ matches:query === '(prefers-reduced-motion: reduce)' && reducedMotion, addEventListener(){} });
  const win = {
    innerHeight:900, scrollY:0, location:{ origin:'https://hotboard.test' }, matchMedia, lastScroll:null,
    scrollTo(options){ this.lastScroll = options; }, addEventListener(type, handler){ (listeners[type] ??= []).push(handler); },
    dispatch(type, event = {}){ (listeners[type] ?? []).forEach(handler => handler(event)); },
  };
  win.parent = win;
  return win;
}
function createStorage(){const map=new Map();return{get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};}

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

function loadApp({ intersectionObserver = true, reducedMotion = false } = {}){
  const clock = createClock(), net = createFetch(), window = createWindow({ reducedMotion }), document = createDocument();
  const names = ['window', 'document', 'sessionStorage', 'localStorage', 'fetch', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
    'requestAnimationFrame', 'cancelAnimationFrame', 'IntersectionObserver', 'matchMedia', 'performance', 'console', 'HTMLElement'];
  const observer = intersectionObserver ? class { observe(){} unobserve(){} } : undefined;
  const values = [window, document, createStorage(), createStorage(), net.fetch, clock.setTimeout, clock.clearTimeout, clock.setInterval, clock.clearInterval,
    clock.requestAnimationFrame, clock.cancelAnimationFrame, observer, window.matchMedia,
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

function readyApp(){
  const app = loadApp();
  app.SOURCES.forEach(src => { src._state = 'loaded'; });
  return app;
}
function renderBoard(app, id, titles){
  const src = app.SOURCES.find(s => s.id === id);
  app.renderCardData(src, cardOf(app, id), titles.map((title, i) => ({ title, url:'https://example.test/' + i })), Date.now());
  return cardOf(app, id);
}
const visibleRows = card => card.querySelectorAll('.rk').filter(li => !li.classList.contains('hide') && !li.classList.contains('over'));
function search(app, text){ app.document.querySelector('#q').value = text; app.applySearch(); }
function chooseTab(app, cat){ app.document.querySelector('#tabs').querySelectorAll('.tab').find(tab => tab.dataset.cat === cat).dispatch('click'); }

test('搜索补全第 10 条之后的命中，清空后回收折叠 DOM', () => {
  const app = readyApp();
  const card = renderBoard(app, 'weibo', Array.from({ length:30 }, (_, i) => i === 0 || i === 14 ? '目标' + i : '其他' + i));
  assert.equal(card.querySelectorAll('.rk').length, 10);
  search(app, '目标');
  assert.equal(card.querySelectorAll('.rk').length, 30);
  assert.equal(visibleRows(card).length, 2);
  assert.match(visibleRows(card)[1].querySelector('.rk-t').textContent, /14/);
  assert.match(app.document.querySelector('#sstat').textContent, /匹配 2 条/);
  search(app, '目标14');
  assert.equal(visibleRows(card).length, 1);
  search(app, '');
  assert.equal(card.querySelectorAll('.rk').length, 10);
  assert.equal(card.querySelector('.more').getAttribute('aria-expanded'), 'false');
});

test('搜索超过 10 条命中时可展开，清空后保留主动展开状态', async () => {
  const app = readyApp();
  const card = renderBoard(app, 'weibo', Array.from({ length:25 }, (_, i) => '目标' + i));
  search(app, '目标');
  assert.equal(visibleRows(card).length, 10);
  assert.equal(card.querySelector('.card-ft').hidden, false);
  assert.equal(card.querySelector('.more').textContent, '展开全部（匹配 25 条）');
  card.querySelector('.more').dispatch('click'); await settle(app);
  assert.equal(visibleRows(card).length, 25);
  assert.equal(card.querySelector('.more').getAttribute('aria-expanded'), 'true');
  search(app, '');
  assert.equal(card.querySelectorAll('.rk').length, 25);
  card.querySelector('.more').dispatch('click');
  assert.equal(card.querySelectorAll('.rk').length, 10);
});

test('分类页签展开折叠网格，并更新 ARIA', () => {
  const app = readyApp(), grid = app.document.querySelector('#grid-tech');
  grid.previousElementSibling.querySelector('.cat-toggle').dispatch('click');
  assert.equal(grid.classList.contains('folded'), true);
  chooseTab(app, 'tech');
  assert.equal(grid.classList.contains('folded'), false);
  assert.equal(grid.previousElementSibling.querySelector('.cat-toggle').getAttribute('aria-expanded'), 'true');
  assert.equal(cardOf(app, 'weibo').classList.contains('off'), true);
  assert.equal(cardOf(app, 'github').classList.contains('off'), false);
});

test('搜索默认全站，选择分类后补载和失败汇总限定当前分类', async () => {
  const app = readyApp();
  renderBoard(app, 'weibo', ['目标综合']); renderBoard(app, 'github', ['目标科技']);
  chooseTab(app, 'hot'); search(app, '目标');
  assert.equal(app.searchSources().length, app.SOURCES.length);
  assert.match(app.document.querySelector('#sstat').textContent, /匹配 2 条/);
  const tech = app.SOURCES.find(s => s.id === 'juejin'), news = app.SOURCES.find(s => s.id === 'txnews');
  tech._state = 'idle'; news._state = 'idle';
  app.SOURCES.find(s => s.id === 'weibo')._state = 'error';
  app.SOURCES.find(s => s.id === 'zhihu')._state = 'loading';
  chooseTab(app, 'tech'); await settle(app);
  assert.equal(app.net.calls.length, 1);
  assert.match(app.net.calls[0].url, new RegExp(tech.cid));
  assert.equal(news._state, 'idle');
  await app.net.reply(0, feed('目标后续科技')); await settle(app);
  assert.match(app.document.querySelector('#sstat').textContent, /当前分类 · 2 条/);
  assert.equal(app.document.querySelector('#sstat').title, '');
  assert.equal(app.document.querySelector('#src-alert').hidden, true);
  assert.ok(app.searchSources().every(src => src.cat === 'tech'));
});

test('搜索中选择分类后清空搜索，分类按用户选择保持展开', async () => {
  const app = readyApp(), grid = app.document.querySelector('#grid-tech');
  app.setGridFolded(grid, true); renderBoard(app, 'github', ['目标']);
  search(app, '目标');
  assert.equal(grid.classList.contains('folded'), false);
  chooseTab(app, 'tech'); await settle(app); search(app, '');
  assert.equal(grid.classList.contains('folded'), false);
});

test('从折叠分类开始搜索，清除后恢复原折叠状态', () => {
  const app = readyApp(), grid = app.document.querySelector('#grid-tech');
  app.setActiveTab('tech', false); app.setGridFolded(grid, true);
  search(app, '目标');
  assert.equal(grid.classList.contains('folded'), false, '搜索期间临时展开');
  search(app, '');
  assert.equal(grid.classList.contains('folded'), true);
  assert.equal(grid.previousElementSibling.querySelector('.cat-toggle').getAttribute('aria-expanded'), 'false');
});

test('关闭失败提示后切换普通分类不重新显示旧失败', () => {
  const app = readyApp(), alert = app.document.querySelector('#src-alert');
  const failed = ['weibo','zhihu','baidu'].map(id => app.SOURCES.find(src => src.id === id));
  failed.forEach(src => { src._state = 'error'; });
  app.updateSourceAlert(); assert.equal(alert.hidden, false);
  app.document.querySelector('#src-alert-close').dispatch('click');
  app.setActiveTab('tech', false); app.updateSourceAlert();
  assert.equal(alert.hidden, true);
  ['github','juejin','sspai'].forEach(id => { app.SOURCES.find(src => src.id === id)._state = 'error'; });
  app.updateSourceAlert();
  assert.equal(alert.hidden, false, '新的失败来源应重新显示提示');
});

test('缺少 IntersectionObserver 时仍初始化并在视口加载卡片', async () => {
  const app = loadApp({ intersectionObserver:false });
  assert.ok(app.document.querySelectorAll('.reveal').every(el => el.classList.contains('in')));
  const card = cardOf(app, 'weibo');
  card.getClientRects = () => [{}];
  card.getBoundingClientRect = () => ({ top:0, bottom:300 });
  app.loadNearViewport(); await settle(app);
  assert.equal(app.net.calls.length, 1);
  assert.match(app.net.calls[0].url, /api\/top\/list/);
});

test('悬浮按钮持有焦点时维持可见，失焦后跟随滚动隐藏', async () => {
  const app = loadApp(), top = app.document.querySelector('#f-top');
  app.document.documentElement.scrollHeight = 2200; app.window.scrollY = 1000;
  app.floatCheck(); await settle(app);
  assert.equal(top.classList.contains('show'), true);
  top.focus(); app.window.scrollY = 0;
  app.floatCheck(); await settle(app);
  assert.equal(top.classList.contains('show'), true);
  assert.equal(top.tabIndex, 0);
  top.blur(); app.floatCheck(); await settle(app);
  assert.equal(top.classList.contains('show'), false);
  assert.equal(top.tabIndex, -1);

  const bottom = app.document.querySelector('#f-bottom');
  app.document.documentElement.scrollTop = 0;
  app.floatCheck(); await settle(app);
  assert.equal(bottom.classList.contains('show'), true);
  bottom.focus(); app.window.scrollY = 1300;
  app.floatCheck(); await settle(app);
  assert.equal(bottom.classList.contains('show'), true);
  assert.equal(bottom.tabIndex, 0);
  bottom.blur(); app.floatCheck(); await settle(app);
  assert.equal(bottom.classList.contains('show'), false);
  assert.equal(bottom.tabIndex, -1);
});

test('减少动态效果偏好下浮动按钮采用即时滚动', () => {
  const app = loadApp({ reducedMotion:true });
  app.document.querySelector('#f-top').dispatch('click');
  assert.equal(app.window.lastScroll.behavior, 'auto');
  const animated = loadApp();
  animated.document.querySelector('#f-top').dispatch('click');
  assert.equal(animated.window.lastScroll.behavior, 'smooth');
});

test('联网补刷在搜索与弹窗结束后启动，重复 online 不重复发请求', async () => {
  const app = loadApp(), src = app.SOURCES.find(s => s.id === 'weibo');
  src._state = 'error';
  app.document.querySelector('#q').value = '目标';
  app.document.querySelector('#d-info').showModal();
  app.window.dispatch('online'); app.window.dispatch('online'); await settle(app);
  assert.equal(app.net.calls.length, 0);
  search(app, ''); await settle(app);
  assert.equal(app.net.calls.length, 0, '弹窗打开时保留补刷意图');
  app.document.querySelector('#d-info').close(); await settle(app);
  assert.equal(app.net.calls.length, 1);
  await app.net.reply(0, feed('恢复')); await settle(app);
  app.flushOnlineRefresh(); await settle(app);
  assert.equal(app.net.calls.length, 1, '补刷完成后不循环重试');
});

test('在途刷新收到 online 后，搜索结束才补刷仍失败榜单', async () => {
  const app = loadApp(), src = app.SOURCES.find(s => s.id === 'weibo');
  app.SOURCES.splice(1); /* 隔离本榜，避免搜索补载其他闲置来源干扰请求计数 */
  src._state = 'error'; src._refreshError = true;
  const running = app.refreshAll(true, true, true); await settle(app);
  app.document.querySelector('#q').value = '目标'; app.window.dispatch('online');
  await app.net.reply(0, null, offline()); await settle(app); await running;
  assert.equal(app.isStale(src), true);
  assert.equal(app.net.calls.length, 1, '搜索期间不触发第二轮');
  search(app, ''); await settle(app);
  assert.equal(app.net.calls.length, 2);
  await app.net.reply(1, feed('恢复')); await settle(app);
  assert.equal(app.isStale(src), false);
});

test('跑马灯重建保留同来源焦点，目标消失后移到存活链接', () => {
  const app = readyApp();
  renderBoard(app, 'weibo', ['旧微博']); renderBoard(app, 'zhihu', ['知乎']); app.buildTicker();
  const track = app.document.querySelector('#tk-track'), old = track.firstElementChild.querySelectorAll('.tk')[0];
  old.focus(); renderBoard(app, 'weibo', ['新微博']); app.buildTicker();
  const focused = app.document.activeElement;
  assert.notEqual(focused, old); assert.equal(focused.dataset.source, 'weibo');
  assert.match(focused.textContent, /新微博/); assert.equal(track.contains(focused), true);
  app.SOURCES.find(src => src.id === 'weibo')._top = null; app.buildTicker();
  assert.equal(app.document.activeElement.dataset.source, 'zhihu');
  app.SOURCES.find(src => src.id === 'zhihu')._top = null; app.buildTicker();
  assert.equal(app.document.activeElement, app.document.querySelector('#q'));
});

test('英文标题和跑马灯同时保证语言标注及 HTML 转义', () => {
  const app = readyApp(), title = '<img src=x onerror="alert(1)"> & title';
  const card = renderBoard(app, 'hackernews', Array.from({ length:12 }, () => title));
  search(app, 'title'); app.buildTicker();
  assert.equal(card.querySelectorAll('.rk-t').length, 12);
  assert.ok(card.querySelectorAll('.rk-t').every(link => link.getAttribute('lang') === 'en'));
  assert.equal(card.querySelectorAll('img').length, 1, '只有平台图标，没有注入图片');
  assert.equal(card.querySelector('.rk-t').textContent, title);
  const link = app.document.querySelector('#tk-track').firstElementChild.querySelector('.tk');
  assert.equal(link.getAttribute('lang'), 'en'); assert.match(link.textContent, /<img/);
  assert.equal(app.SOURCES.find(src => src.id === 'weibo').lang, undefined);
  assert.equal(app.SOURCES.find(src => src.id === 'x').lang, undefined);
});

test('并发结果合并播报，忙碌状态清除，弹窗关闭后补播', async () => {
  const app = loadApp(), sources = app.SOURCES.filter(src => ['weibo','zhihu'].includes(src.id));
  sources.forEach(src => app.enqueueLoad(src, cardOf(app, src.id), {}));
  assert.equal(cardOf(app, 'weibo').querySelector('.card-bd').getAttribute('aria-busy'), 'true');
  await app.net.reply(0, feed('第一条')); await app.net.reply(1, feed('第二条')); await settle(app);
  assert.equal(cardOf(app, 'weibo').querySelector('.card-bd').getAttribute('aria-busy'), null);
  assert.equal(app.document.querySelector('#load-status').textContent, '');
  await app.clock.advance(500);
  assert.match(app.document.querySelector('#load-status').textContent, /成功 2 个/);
  app.document.querySelector('#d-info').showModal();
  const src = sources[0]; app.enqueueLoad(src, cardOf(app, src.id), { force:true }); await settle(app);
  await app.net.reply(2, null, offline()); await app.clock.advance(500);
  assert.match(app.document.querySelector('#load-status').textContent, /成功 2 个/);
  app.document.querySelector('#d-info').close(); await settle(app);
  assert.match(app.document.querySelector('#load-status').textContent, /微博热搜刷新失败，显示上次数据/);
});

test('X 全球加 62 个国家地区，App Store 34 项，全球请求无地区路径', () => {
  const app = loadApp();
  assert.equal(app.X_REGIONS.length, 63); assert.equal(app.APP_REGIONS.length, 34);
  const src = app.SOURCES.find(s => s.id === 'x'); src.region = 'worldwide';
  app.enqueueLoad(src, cardOf(app, src.id), {});
  assert.equal(app.net.calls[0].url, 'https://cors.redoc.ly/https://getdaytrends.com/');
});

test('搜索中切换地区后，新地区列表立即套用当前过滤条件', async () => {
  const app = readyApp();
  const src = app.SOURCES.find(s => s.id === 'appstore');
  const card = cardOf(app, 'appstore');
  const usItems = [{ title:'US 命中项', url:'https://example.test/us1' }, { title:'US 排除项', url:'https://example.test/us2' }];
  const jpItems = [{ title:'JP 命中项', url:'https://example.test/jp1' }, { title:'JP 排除项', url:'https://example.test/jp2' }];
  app.renderCardData(src, card, usItems, Date.now());
  app.session.setItem('hotboard-cache-v1:appstore:us', JSON.stringify({ t: Date.now(), items: usItems }));
  app.session.setItem('hotboard-cache-v1:appstore:jp', JSON.stringify({ t: Date.now(), items: jpItems }));
  search(app, '命中');
  assert.equal(card.querySelectorAll('.rk').filter(li => !li.classList.contains('hide')).length, 1);
  const select = card.querySelector('.region-select');
  select.value = 'jp';
  select.dispatch('change');
  const visible = () => card.querySelectorAll('.rk').filter(li => !li.classList.contains('hide'));
  assert.equal(visible().length, 1, '切换地区后下一帧前过滤已生效');
  assert.match(visible()[0].querySelector('.rk-t').textContent, /JP 命中项/);
});

test('清空卡片数据会重置展开状态', () => {
  const app = readyApp();
  const src = app.SOURCES.find(s => s.id === 'weibo');
  const card = cardOf(app, 'weibo');
  const items = Array.from({ length: 20 }, (_, i) => ({ title: 't' + i, url: 'https://example.test/' + i }));
  src._expanded = true;
  app.renderCardData(src, card, items, Date.now());
  app.clearCardData(src, card);
  assert.equal(src._expanded, false);
  assert.equal(src._hydrated, false);
  assert.equal(card.querySelectorAll('.rk').length, 0);
});

test('视口兜底与分类补载跳过错误来源，显式重试仍会恢复', async () => {
  const app = readyApp();
  const src = app.SOURCES.find(s => s.id === 'weibo');
  const card = cardOf(app, 'weibo');
  card.getClientRects = () => [{}];
  card.getBoundingClientRect = () => ({ top: 0, bottom: 300 });
  src._state = 'error';
  app.loadNearViewport();
  assert.equal(app.net.calls.length, 0, '错误来源不被视口兜底自动重试');
  const grid = app.document.querySelector('#grid-hot');
  grid.querySelectorAll('.card').forEach(el => { if (el._src !== src) el._src._state = 'loaded'; });
  app.loadGridCards(grid);
  assert.equal(app.net.calls.length, 0, '错误来源不被分类补载自动重试');
  app.enqueueLoad(src, card, { force: true });
  assert.equal(app.net.calls.length, 1, '显式刷新仍可恢复错误来源');
});

test('关闭失败提示后不因分类切换重弹，出现新失败来源时重新提示', () => {
  const app = readyApp(), alert = app.document.querySelector('#src-alert');
  ['weibo', 'zhihu', 'baidu'].forEach(id => { app.SOURCES.find(src => src.id === id)._state = 'error'; });
  app.updateSourceAlert();
  assert.equal(alert.hidden, false);
  app.document.querySelector('#src-alert-close').dispatch('click');
  assert.equal(alert.hidden, true);
  app.setActiveTab('tech', false); app.updateSourceAlert();
  assert.equal(alert.hidden, true, '旧失败集合不重新弹出');
  app.SOURCES.find(src => src.id === 'github')._state = 'error';
  app.updateSourceAlert();
  assert.equal(alert.hidden, false, '出现新的失败来源后重新提示');
});

test('视口内的揭示元素在 IO 不回调时也能显现，并清除入场过渡延迟', async () => {
  const app = loadApp({ intersectionObserver: true });
  const all = app.document.querySelectorAll('.card');
  const card = all[0];
  const offscreen = all[1];
  /* 测试桩不实现布局：模拟 revealInView 所需的相交矩形 */
  card.getClientRects = () => [{}];
  card.getBoundingClientRect = () => ({ top: 0, bottom: 300 });
  offscreen.getClientRects = () => [{}];
  offscreen.getBoundingClientRect = () => ({ top: 5000, bottom: 5300 });
  card.classList.remove('in');
  offscreen.classList.remove('in');
  card.style.transitionDelay = '70ms';
  app.revealInView();
  assert.equal(card.classList.contains('in'), true);
  assert.equal(offscreen.classList.contains('in'), false);
  assert.equal(card.style.transitionDelay, '70ms');
  await app.clock.advance(700);
  assert.equal(card.style.transitionDelay, '');
});

test('折叠分类后浮钮状态会随布局变化立即重算', async () => {
  const app = loadApp();
  app.window.innerHeight = 900;
  app.document.documentElement.scrollHeight = 2200;
  app.document.documentElement.scrollTop = 0;
  app.window.scrollY = 0;
  app.floatCheck();
  await settle(app);
  const bottom = app.document.querySelector('#f-bottom');
  assert.equal(bottom.classList.contains('show'), true);
  app.document.documentElement.scrollHeight = 300;
  app.setGridFolded(app.document.querySelector('#grid-tech'), true);
  await settle(app);
  assert.equal(bottom.classList.contains('show'), false);
  assert.equal(bottom.tabIndex, -1);
});

test('输入法组词期间不触发搜索，组词结束后正常搜索', async () => {
  const app = readyApp();
  renderBoard(app, 'weibo', ['中文字段一', '其他']);
  const q = app.document.querySelector('#q');
  q.dispatch('compositionstart');
  q.value = 'zhong';
  q.dispatch('input', { isComposing: true });
  await app.clock.advance(500);
  assert.equal(app.document.body.classList.contains('searching'), false);
  q.value = '中';
  q.dispatch('compositionend');
  await app.clock.advance(500);
  assert.equal(app.document.body.classList.contains('searching'), true);
  assert.match(app.document.querySelector('#sstat').textContent, /匹配 1 条/);
});

test('fmtHot 对含万亿的异常长串同样截断', () => {
  const app = loadApp();
  assert.equal(app.fmtHot('9.9万亿'), '9.9万亿');
  assert.equal(app.fmtHot('万亿'.repeat(30)).length, 25);
  assert.equal(app.fmtHot({}), '');
  assert.equal(app.fmtHot(12345678), '1234.6万');
});

test('切换分类与展开分类后，新露出的视口内卡片会补齐显现', async () => {
  const app = readyApp();
  const tech = app.document.querySelectorAll('#grid-tech .card');
  tech.forEach(c => {
    c.getClientRects = () => [{}];
    c.getBoundingClientRect = () => ({ top: 100, bottom: 400, left: 0, right: 300 });
    c.classList.remove('in');
  });
  app.setActiveTab('tech', false);
  assert.equal(tech[0].classList.contains('in'), true, '切换分类后视口内卡片补齐显现');
  const hotCard = app.document.querySelector('#grid-hot .card');
  hotCard.classList.remove('in');
  hotCard.getClientRects = () => [{}];
  hotCard.getBoundingClientRect = () => ({ top: 100, bottom: 400, left: 0, right: 300 });
  const hotGrid = app.document.querySelector('#grid-hot');
  app.setGridFolded(hotGrid, true);
  app.setGridFolded(hotGrid, false);
  assert.equal(hotCard.classList.contains('in'), true, '展开分类后视口内卡片补齐显现');
});

test('地区切换会先清除本次失败状态，再按当前搜索词重新过滤', async () => {
  const app = readyApp();
  const src = app.SOURCES.find(s => s.id === 'appstore');
  const card = cardOf(app, 'appstore');
  const items = [{ title:'命中项', url:'https://example.test/1' }, { title:'排除项', url:'https://example.test/2' }];
  app.session.setItem('hotboard-cache-v1:appstore:jp', JSON.stringify({ t: Date.now(), items }));
  src.region = 'us';
  src._refreshError = true;
  app.renderCardData(src, card, items, Date.now());
  search(app, '命中');
  const select = card.querySelector('.region-select');
  select.value = 'jp';
  select.dispatch('change');
  assert.equal(src._refreshError, false, '切换地区后旧的刷新失败标记应清除');
  const visible = card.querySelectorAll('.rk').filter(li => !li.classList.contains('hide'));
  assert.equal(visible.length, 1);
  assert.match(visible[0].querySelector('.rk-t').textContent, /命中项/);
});

test('搜索中切换分类会提示当前搜索范围，清空后恢复原分类', async () => {
  const app = readyApp();
  renderBoard(app, 'weibo', ['目标综合']); renderBoard(app, 'github', ['目标科技']);
  app.setActiveTab('hot', false);
  search(app, '目标');
  chooseTab(app, 'tech');
  await settle(app);
  assert.equal(app.searchSources().length, app.SOURCES.filter(s => s.cat === 'tech').length);
  assert.equal(app.document.querySelectorAll('.toast').length, 2, '进入搜索与切换分类各有一次提示');
  search(app, '');
  assert.equal(app.document.querySelector('#tabs .tab.on')?.dataset.cat, 'tech');
});

test('主源条目结构异常时给出可区分的错误信息', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'weibo');
  const invalid = assert.rejects(app.loadSource(src), /主源条目结构异常/);
  assert.equal(app.net.calls.length, 1);
  await app.net.reply(0, { code: 200, data: [{ foo: 'bar' }] });
  await invalid;
  const empty = assert.rejects(app.loadSource(src), /主源数据异常/);
  await app.net.reply(1, { code: 200, data: [] });
  await empty;
});

test('卫报经 rss2json 解析 JSON 标题与链接', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'guardian');
  const pending = app.loadSource(src);
  assert.equal(app.net.calls.length, 1);
  assert.match(app.net.calls[0].url, /^https:\/\/api\.rss2json\.com\/v1\/api\.json\?rss_url=https%3A%2F%2Fwww\.theguardian\.com%2Fworld%2Frss$/);
  await app.net.reply(0, { status: 'ok', items: [
    { title: '  Guardian headline  ', link: 'https://www.theguardian.com/world/2026/dec/31/story' },
    { title: '缺链接', link: '' },
  ] });
  const items = await pending;
  assert.deepEqual(items, [{ title: 'Guardian headline', url: 'https://www.theguardian.com/world/2026/dec/31/story' }]);
});

test('rss2json 返回非 ok 状态时报错', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'guardian');
  const pending = assert.rejects(app.loadSource(src), /RSS2JSON 数据异常/);
  await app.net.reply(0, { status: 'error', items: [] });
  await pending;
});

test('IMDb 经 Cinemeta 取条目并生成作品页链接', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'imdb');
  const pending = app.loadSource(src);
  assert.equal(app.net.calls.length, 1);
  assert.match(app.net.calls[0].url, /^https:\/\/cinemeta-catalogs\.strem\.io\/top\/catalog\/movie\/top\.json$/);
  await app.net.reply(0, { metas: [
    { name: 'Dune: Part Two', imdb_id: 'tt15239678', imdbRating: '8.4' },
    { name: '无 ID' },
  ] });
  const items = await pending;
  assert.deepEqual(items, [{ title: 'Dune: Part Two', url: 'https://www.imdb.com/title/tt15239678/' }]);
});

test('Cinemeta 返回空列表时报错', async () => {
  const app = loadApp();
  const src = app.SOURCES.find(s => s.id === 'imdb');
  const pending = assert.rejects(app.loadSource(src), /IMDb 数据异常/);
  await app.net.reply(0, { metas: [] });
  await pending;
});
