/* ================= 页面嵌入保护 ================= */
/* GitHub Pages 无法配置 frame-ancestors / X-Frame-Options 响应头：被其他站点嵌入时，
   由样式隐藏全部内容并只保留直达提示，避免点击劫持；同源页面嵌入不受影响 */
let framed = window.parent !== window;
if (framed){
  try { framed = window.parent.location.origin !== window.location.origin; } catch(e){}
}
if (framed) document.documentElement.dataset.framed = '';

/* ================= 工具 ================= */
const $  = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL = u => {
  const s = String(u ?? '').trim();
  if (!/^https?:\/\//i.test(s)) return '#';
  try {
    const url = new URL(s);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return '#';
    return url.href;
  } catch {
    return '#';
  }
};
const pad = n => String(n).padStart(2,'0');
const fmtTime = ts => new Date(ts).toTimeString().slice(0,8);
const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9z"/></svg>';

function fmtHot(h){
  /* 仅接受字符串/数字，防御上游返回对象、布尔等异常形状；超长串截断防撑破布局 */
  if (typeof h !== 'string' && typeof h !== 'number') return '';
  const s = String(h).trim();
  if (!s) return '';
  if (/[万亿]/.test(s)) return s.length > 24 ? s.slice(0, 24) + '…' : s;
  const n = Number(s.replace(/[, ]/g,''));
  if (!isNaN(n) && n >= 1e8) return (n/1e8).toFixed(1) + '亿';
  if (!isNaN(n) && n >= 1e4) return (n/1e4).toFixed(1) + '万';
  return s.length > 24 ? s.slice(0, 24) + '…' : s;
}
function fmtStamp(ts){
  const d = new Date(ts), now = new Date();
  const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  return sameDay ? fmtTime(ts) : `${d.getMonth()+1}/${d.getDate()} ${fmtTime(ts)}`;
}
const TOAST_SHOW_MS = 3600;
const TOAST_FADE_MS = 400;
function toast(msg){
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  box.appendChild(el);
  /* 用 addEventListener 一次性启用过渡，避免重复触发；rAF 与定时器任一可用即可显示 */
  let shown = false;
  const show = () => { if (shown) return; shown = true; el.classList.add('show'); };
  requestAnimationFrame(show);
  setTimeout(show, 200);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), TOAST_FADE_MS); }, TOAST_SHOW_MS);
}

/* 合并并发榜单结果，避免多个 live region 同时播报整份榜单 */
const loadAnnouncements = new Map();
let loadAnnouncementTimer = 0;
let lastAnnouncementText = '';
function queueLoadAnnouncement(src, result){
  if (result?.superseded) return;
  const region = src.regions ? '（' + regionName(src) + '）' : '';
  loadAnnouncements.set(src.id, { name:src.name + region, result });
  if (!loadAnnouncementTimer) loadAnnouncementTimer = setTimeout(flushLoadAnnouncements, ANNOUNCE_BATCH_MS);
}
function flushLoadAnnouncements(){
  clearTimeout(loadAnnouncementTimer);
  loadAnnouncementTimer = 0;
  if (!loadAnnouncements.size || dInfo.open) return;
  const completed = [...loadAnnouncements.values()];
  loadAnnouncements.clear();
  const failed = completed.filter(entry => !entry.result?.ok).length;
  const status = $('#load-status');
  const text = completed.length === 1
    ? completed[0].name + (failed ? (completed[0].result?.shown ? '刷新失败，显示上次数据' : '加载失败') : '榜单已更新')
    : `已处理 ${completed.length} 个榜单，成功 ${completed.length - failed} 个${failed ? '，失败 ' + failed + ' 个' : ''}`;
  /* 相同文案先清空再写入，让辅助技术重复播报；不同文案由 live region 自然播报 */
  if (text === lastAnnouncementText) status.textContent = '';
  status.textContent = text;
  lastAnnouncementText = text;
}

/* ================= 时钟 ================= */
const WD = '日一二三四五六';
function tickClock(){
  const d = new Date();
  $('#clock-time').innerHTML = `${pad(d.getHours())}<i>:</i>${pad(d.getMinutes())}<i>:</i>${pad(d.getSeconds())}`;
  $('#clock-date').textContent = `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${WD[d.getDay()]}`;
}
tickClock();

/* ================= 主题切换 ================= */
let themeTarget = document.documentElement.dataset.theme || 'light';
let themeSwitchId = 0;
function syncThemeColor(theme){
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  const color = theme === 'dark' ? '#131519' : '#f3f2ec';
  metas.forEach((meta, i) => {
    if (i === 0){ meta.removeAttribute('media'); meta.content = color; }
    else meta.remove();
  });
}
syncThemeColor(themeTarget);
function commitTheme(root, next){
  root.dataset.theme = next;
  syncThemeColor(next);
  try { localStorage.setItem('hotboard-theme', next); } catch(e){}
}
/* 未手动选择过主题时，实时跟随系统深浅色变化（不写入 localStorage，避免冻结跟随） */
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
  let manual = false;
  try { manual = !!localStorage.getItem('hotboard-theme'); } catch(_){}
  if (manual) return;
  themeTarget = e.matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = themeTarget;
  syncThemeColor(themeTarget);
});
$('#btn-theme').addEventListener('click', () => {
  const root = document.documentElement;
  const next = themeTarget === 'dark' ? 'light' : 'dark';
  themeTarget = next;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const id = ++themeSwitchId;
  const finish = () => {
    if (id !== themeSwitchId) return;
    root.classList.remove('theme-switching', 'theme-vt');
  };

  root.classList.add('theme-switching');
  if (reduce || typeof document.startViewTransition !== 'function'){
    commitTheme(root, next);
    if (reduce){
      finish();
    }else{
      requestAnimationFrame(() => requestAnimationFrame(finish));
    }
    return;
  }

  root.classList.add('theme-vt');
  try{
    const vt = document.startViewTransition(() => commitTheme(root, next));
    vt.finished.then(finish, finish);
  }catch(e){
    commitTheme(root, next);
    requestAnimationFrame(() => requestAnimationFrame(finish));
  }
});

/* ================= 站点统计：运行时长 + 加载速度 ================= */
const SITE_BIRTH = new Date('2026-07-20T00:00:00+08:00').getTime();
function tickUptime(){
  const s = Math.max(0, Math.floor((Date.now() - SITE_BIRTH) / 1000));
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  $('#stat-uptime').textContent = `${d} 天 ${pad(h)} 时 ${pad(m)} 分 ${pad(sec)} 秒`;
}
tickUptime();

function reportLoadTime(){
  const el = $('#stat-load');
  let ms = null;
  try{
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.loadEventEnd > 0) ms = nav.loadEventEnd - nav.startTime;
  }catch(e){}
  if (ms === null) ms = performance.now();
  el.textContent = ms >= 1000 ? (ms / 1000).toFixed(2) + ' 秒' : Math.round(ms) + ' 毫秒';
}
if (document.readyState === 'complete') setTimeout(reportLoadTime, 0);
else window.addEventListener('load', () => setTimeout(reportLoadTime, 0));

/* ================= 卡片渲染 ================= */
const board = $('#board');
const cardMap = new Map();

function skeleton(){
  let rows = '';
  const ws = [86,72,92,64,80,58,88,70];
  for (let i = 0; i < 8; i++){
    rows += `<div class="sk"><span class="b c"></span><span class="b t" style="max-width:${ws[i]}%"></span><span class="b h"></span></div>`;
  }
  return rows;
}
function itemHTML(it, i, lang = ''){
  const r = i + 1;
  const hot = fmtHot(it.hot);
  const extra = it.score
    ? `<span class="rk-h rk-score" title="豆瓣评分">${STAR}${esc(it.score)}</span>`
    : hot ? `<span class="rk-h">${FLAME}${esc(hot)}</span>` : '';
  return `<li class="rk">
    <span class="rank${r <= 3 ? ' r'+r : ''}">${r}</span>
    <a class="rk-t"${lang ? ` lang="${esc(lang)}"` : ''} href="${esc(safeURL(it.url))}" target="_blank" rel="noopener noreferrer" title="${esc(it.title)}">${esc(it.title)}</a>
    ${extra}
  </li>`;
}
/* 图标加载失败回退为字符徽标：隐藏 img 并显示 noicon 态 */
function watchIconFallback(img, box){
  img.addEventListener('error', () => box.classList.add('noicon'));
}
function listHTML(items, lang){
  return '<ol class="ranklist">' + items.map((it, i) => itemHTML(it, i, lang)).join('') + '</ol>';
}
function indexList(ol, items){
  const lis = ol.children;
  for (let i = 0; i < lis.length; i++){
    lis[i]._search = String(items[i]?.title || '').toLowerCase();
  }
}
function renderItems(src, el, items){
  const wasExpanded = src._expanded === true;
  const active = document.activeElement;
  const hadFocus = active && el.contains(active) && active.classList.contains('rk-t');
  const focusIndex = hadFocus ? [...el.querySelectorAll('.rk-t')].indexOf(active) : -1;
  src._items = items;
  src._expanded = wasExpanded && items.length > SHOW;
  src._hydrated = items.length <= SHOW || src._expanded;
  const body = el.querySelector('.card-bd');
  body.innerHTML = listHTML(src._expanded ? items : items.slice(0, SHOW), src.lang);
  const ol = body.querySelector('.ranklist');
  if (items.length > SHOW && !src._expanded) ol.classList.add('collapsed');
  indexList(ol, items);
  if (focusIndex >= 0){
    const links = el.querySelectorAll('.rk-t');
    if (links[focusIndex]) links[focusIndex].focus({ preventScroll:true });
  }
}
function ensureFullList(src, el){
  if (!src._items || src._hydrated) return;
  const ol = el.querySelector('.ranklist');
  if (!ol) return;
  const extra = src._items.slice(SHOW);
  if (extra.length) ol.insertAdjacentHTML('beforeend', extra.map((it, i) => itemHTML(it, i + SHOW, src.lang)).join(''));
  src._hydrated = true;
  indexList(ol, src._items);
}
function trimList(src, el){
  if (!src._items || src._items.length <= SHOW) return;
  const ol = el.querySelector('.ranklist');
  if (!ol) return;
  while (ol.children.length > SHOW) ol.lastElementChild.remove();
  src._hydrated = false;
  ol.classList.add('collapsed');
  const ft = el.querySelector('.card-ft');
  const more = el.querySelector('.more');
  if (ft && !el.classList.contains('has-region')) ft.hidden = false;
  if (more) updateMore(more, false, src._count);
}
function trimCollapsedLists(){
  cardMap.forEach(el => {
    const src = el._src;
    if (src?._hydrated && !src._expanded) trimList(src, el);
  });
}
/* 展开/收起按钮：统一更新文案与 aria-expanded，避免多处重复推导 */
function updateMore(more, expanded, total, matchTotal){
  if (!more) return;
  if (expanded){ more.textContent = '收起榜单'; }
  else { more.textContent = matchTotal == null ? `展开全部（共 ${total} 条）` : `展开全部（匹配 ${matchTotal} 条）`; }
  more.setAttribute('aria-expanded', String(!!expanded));
}
function renderCardData(src, el, items, ts){
  src._top = { title: items[0].title, url: items[0].url, char: src.char, color: src.color };
  src._count = items.length;
  src._dataTs = ts;
  renderItems(src, el, items);
  const ft = el.querySelector('.card-ft');
  const more = el.querySelector('.more');
  if (items.length > SHOW){
    ft.hidden = false;
    updateMore(more, src._expanded, items.length);
  }else{
    ft.hidden = !src.regions;
  }
  const ptime = el.querySelector('.ptime');
  ptime.textContent = '抓取于 ' + fmtStamp(ts);
  ptime.title = src.api ? '抓取时间' : '抓取时间；数据来自 Codelife 第三方聚合，可能滞后官方';
}
function regionName(src){
  return (src.regions || []).find(r => r.id === src.region)?.name || '';
}
function sourceHome(src){
  if (src.api === 'appstore') return `https://apps.apple.com/${src.region}/charts/iphone`;
  return src.home;
}
function sourceSub(src){
  if (src.api === 'x'){
    const name = regionName(src);
    return name === '全球' ? '全球实时趋势' : `${name}实时趋势`;
  }
  if (src.api === 'appstore') return `热门免费应用 · ${regionName(src)}`;
  return src.sub;
}
function buildCard(src){
  const el = document.createElement('article');
  el.className = 'card reveal';
  el.dataset.cat = src.cat;
  el._src = src;
  if (!src._state) src._state = 'idle';
  const small = src.char.length > 1 ? ' small' : '';
  const icon = iconURL(src.id);
  const regionPicker = src.regions ? `
    <footer class="card-ft region">
      <label class="region-pick">
        <span class="region-cap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.7 4 5.7 4 9s-1.2 6.3-4 9c-2.8-2.7-4-5.7-4-9s1.2-6.3 4-9z"/></svg>
          地区
        </span>
        <span class="region-box">
          <select class="region-select" aria-label="选择${esc(src.name)}的国家或地区">
            ${src.regions.map(r => `<option value="${esc(r.id)}"${r.id === src.region ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}
          </select>
          <svg class="region-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </span>
      </label>
    </footer>` : '';
  el.innerHTML = `
    <header class="card-hd">
      <span class="pbadge${small}" style="--pc:${esc(src.color)}">
        ${icon ? `<img src="${esc(icon)}" alt="" loading="lazy" decoding="async">` : ''}
        <b>${esc(src.char)}</b>
      </span>
      <div class="pmeta">
        <h3><a href="${esc(sourceHome(src))}" target="_blank" rel="noopener noreferrer" title="访问「${esc(src.name)}」官方榜单">${esc(src.name)}<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a></h3>
        <p><span class="psub">${esc(sourceSub(src))}</span><span class="ptime">加载中…</span>${src.api ? '' : '<span class="src-tag" title="数据来自 Codelife 第三方聚合，可能滞后官方">第三方</span>'}</p>
      </div>
      <button class="iconbtn card-refresh" aria-label="刷新${esc(src.name)}" title="刷新本榜">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15"/></svg>
      </button>
    </header>
    <div class="card-bd">${skeleton()}</div>
    ${regionPicker || '<footer class="card-ft" hidden><button class="more" aria-expanded="false"></button></footer>'}`;
  const badge = el.querySelector('.pbadge');
  if (!icon) badge.classList.add('noicon');
  else watchIconFallback(badge.querySelector('img'), badge);
  el.querySelector('.card-refresh').addEventListener('click', () => enqueueLoad(src, el, { force:true }));
  const more = el.querySelector('.more');
  if (more) more.addEventListener('click', function(){
    const ol = el.querySelector('.ranklist');
    if (!ol) return;
    if (ol.classList.contains('collapsed')) ensureFullList(src, el);
    const collapsed = ol.classList.toggle('collapsed');
    src._expanded = !collapsed;
    if (qInput.value.trim()) scheduleSearch();
    else if (collapsed) trimList(src, el);
    else updateMore(this, true, src._count);
  });
  const regionSelect = el.querySelector('.region-select');
  if (regionSelect){
    el.classList.add('has-region');
    regionSelect.addEventListener('change', () => {
      if (!src.regions.some(r => r.id === regionSelect.value)) return;
      src.region = regionSelect.value;
      el.querySelector('.pmeta h3 a').href = sourceHome(src);
      el.querySelector('.psub').textContent = sourceSub(src);
      /* 旧地区内容立即下架：新地区有缓存则先展示，否则回到骨架屏 */
      const cached = readCache(src);
      if (cached){
        renderCardData(src, el, cached.items, cached.t);
        scheduleTicker();
      }else{
        clearCardData(src, el);
      }
      src._refreshError = false;
      /* 搜索中切换地区：新地区列表必须立即重新套用当前过滤条件 */
      if (qInput.value.trim()) applySearch();
      /* 键盘方向键切换 select 会逐键触发 change：立即抢占旧地区请求，去抖后只刷新最终选择的地区 */
      enqueueLoad(src, el, { force:true, supersede:true, delay:REGION_DEBOUNCE_MS });
    });
  }
  cardMap.set(src.id, el);
  return el;
}
function friendlyError(reason){
  if (reason === '请求超时') return '请求超时，请稍后重试';
  if (/^HTTP \d+/.test(reason)) return '数据源暂时不可用';
  return '榜单加载失败，请稍后重试';
}
/* 每帧只写入一张榜单，避免多个响应同帧渲染造成长帧 */
const renderQueue = [];
let renderScheduled = false;
let renderWatchdog = 0;      /* rAF 失效兜底定时器 */
let lastFlushAt = 0;         /* 最近一次出队时间，供看门狗判断 rAF 是否存活 */
function flushRenderQueue(){
  renderScheduled = false;
  lastFlushAt = performance.now();
  const run = renderQueue.shift();
  if (run) run();
  if (renderQueue.length){
    renderScheduled = true;
    requestAnimationFrame(flushRenderQueue);
  }
}
function renderSlot(){
  if (document.hidden) return Promise.resolve();
  return new Promise(resolve => {
    renderQueue.push(resolve);
    if (!renderScheduled){
      renderScheduled = true;
      requestAnimationFrame(flushRenderQueue);
    }
    /* 部分环境（遮挡窗口、内嵌 WebView）visibilityState 为 visible 但 rAF 不触发；
       看门狗接管出队，避免渲染管线与加载队列永久挂起 */
    if (!renderWatchdog){
      renderWatchdog = setInterval(() => {
        if (!renderQueue.length){ clearInterval(renderWatchdog); renderWatchdog = 0; return; }
        if (performance.now() - lastFlushAt > RENDER_STALL_MS) flushRenderQueue();
      }, RENDER_WATCHDOG_MS);
    }
  });
}
/* 等待渲染槽位，若等待期间被新请求取代则返回 false */
async function renderIfCurrent(src, seq){
  await renderSlot();
  return src._seq === seq;
}
/* 清空卡片数据回到骨架屏（地区切换后新地区暂无缓存时使用） */
function clearCardData(src, el){
  el.querySelector('.card-bd').innerHTML = skeleton();
  el.querySelector('.ptime').textContent = '加载中…';
  src._items = null;
  src._hydrated = false;
  src._expanded = false;
  src._count = 0;
  src._dataTs = 0;
  src._top = null;
  src._refreshError = false;
  scheduleTicker();
}
async function loadCard(src, el, { force = false } = {}){
  const body = el.querySelector('.card-bd');
  const ft = el.querySelector('.card-ft');
  const btn = el.querySelector('.card-refresh');
  const seq = (src._seq = (src._seq || 0) + 1);
  /* 固定本次请求的地区快照：请求地址与缓存键始终对应同一地区，不受之后切换影响 */
  const requestSrc = src.regions ? { ...src, region: src.region } : src;
  src._abort?.abort();
  const ctrl = new AbortController();
  src._abort = ctrl;
  let cached = readCache(requestSrc);
  if (cached){
    try{
      if (!(await renderIfCurrent(src, seq))) return { ok:false, superseded:true };
      renderCardData(src, el, cached.items, cached.t);
      scheduleTicker();
      if (!force && Date.now() - cached.t < REFRESH_MS){
        btn.classList.remove('spin');
        src._refreshError = false;
        if (qInput.value.trim()) scheduleSearch();
        return { ok:true, shown:true, cached:true };
      }
    }catch(e){
      console.warn('[hotboard] 缓存渲染失败', src.id, e);
      cached = null;
    }
  }
  const previous = src._items ? { items: src._items, t: src._dataTs || Date.now() } : null;
  btn.classList.add('spin');
  btn.setAttribute('aria-busy', 'true');
  if (!cached && !src._items) ft.hidden = !src.regions;
  try{
    const items = cleanItems(await loadSource(requestSrc, ctrl.signal));
    if (seq !== src._seq) return { ok:false, superseded:true };
    if (!items.length) throw new Error('空数据');
    writeCache(requestSrc, items);
    if (!(await renderIfCurrent(src, seq))) return { ok:false, superseded:true };
    renderCardData(src, el, items, Date.now());
    src._refreshError = false;
    scheduleTicker();
    if (qInput.value.trim()) scheduleSearch();
    return { ok:true, shown:true, count:items.length };
  }catch(e){
    if (seq !== src._seq) return { ok:false, superseded:true };
    const reason = e?.name === 'AbortError' ? '请求超时' : (e?.message || String(e));
    console.warn('[hotboard] 加载失败', src.id, reason);
    const fallback = cached || previous;
    if (fallback){
      src._refreshError = true;
      if (!(await renderIfCurrent(src, seq))) return { ok:false, superseded:true };
      renderCardData(src, el, fallback.items, fallback.t);
      const ptime = el.querySelector('.ptime');
      ptime.textContent = (cached ? '缓存 · ' : '上次数据 · ') + fmtStamp(fallback.t);
      ptime.title = `网络刷新失败（${reason}），显示${cached ? '缓存数据' : '上次成功数据'}`;
      scheduleTicker();
      if (qInput.value.trim()) scheduleSearch();
      return { ok:false, shown:true, stale:true, reason };
    }
    if (!(await renderIfCurrent(src, seq))) return { ok:false, superseded:true };
    src._refreshError = true;
    body.innerHTML = `<div class="card-err"><p>${esc(friendlyError(reason))}<span class="err-detail">${esc(reason)}</span></p><button class="retry">重新加载</button></div>`;
    el.querySelector('.ptime').textContent = '加载失败';
    el.querySelector('.ptime').title = reason;
    src._top = null;
    scheduleTicker();
    body.querySelector('.retry').addEventListener('click', () => enqueueLoad(src, el, { force:true }));
    return { ok:false, shown:false, reason };
  }finally{
    if (src._abort === ctrl) src._abort = null;
    if (seq === src._seq){
      btn.classList.remove('spin');
      btn.removeAttribute('aria-busy');
    }
  }
}

/* ================= 按需加载队列 ================= */
const loadQueue = [];
let activeLoads = 0;
function enqueueLoad(src, el, opts = {}){
  if (!src || !el) return Promise.resolve({ ok:false, reason:'missing-card' });
  const pending = src._state === 'queued' || src._state === 'loading';
  /* force 请求抢占在途任务，避免手动刷新被未带 force 的旧加载短路 */
  const preempt = pending && (opts.supersede || opts.force);
  if (pending && !preempt) return src._promise || Promise.resolve({ ok:false, superseded:true });
  if (!pending && src._state === 'loaded' && !opts.force && !opts.supersede) return Promise.resolve({ ok:true, skipped:true });
  if (preempt){
    src._seq = (src._seq || 0) + 1;
    src._abort?.abort();
    for (let i = loadQueue.length - 1; i >= 0; i--){
      if (loadQueue[i].src === src){
        const old = loadQueue.splice(i, 1)[0];
        old.resolve({ ok:false, superseded:true });
      }
    }
  }
  src._state = 'queued';
  el.querySelector('.card-bd').setAttribute('aria-busy', 'true');
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  /* readyAt：延迟任务的最早出队时间（地区切换去抖），0 表示立即就绪 */
  const job = { src, el, opts, resolve, promise, readyAt: opts.delay > 0 ? performance.now() + opts.delay : 0 };
  src._job = job;
  src._promise = promise;
  loadQueue.push(job);
  drainLoadQueue();
  return promise;
}
let drainTimer = 0, drainAt = 0;
function scheduleDrain(at){
  if (drainTimer && drainAt <= at) return;
  clearTimeout(drainTimer);
  drainAt = at;
  drainTimer = setTimeout(() => { drainTimer = 0; drainLoadQueue(); }, Math.max(0, at - performance.now()));
}
async function drainLoadQueue(){
  while (activeLoads < LOAD_CONCURRENCY && loadQueue.length){
    /* 延迟任务到期前不出队；队列中只剩延迟任务时，等到最早到期再继续 */
    const now = performance.now();
    const next = loadQueue.findIndex(job => job.readyAt <= now);
    if (next < 0){ scheduleDrain(Math.min(...loadQueue.map(job => job.readyAt))); return; }
    const job = loadQueue.splice(next, 1)[0];
    activeLoads++;
    if (job.src._job === job) job.src._state = 'loading';
    let result;
    try{
      result = await loadCard(job.src, job.el, job.opts);
    }catch(e){
      result = { ok:false, shown:false, reason:e?.message || String(e) };
    }
    activeLoads--;
    if (job.src._job === job){
      job.src._state = result?.shown ? 'loaded' : 'error';
      job.src._job = null;
      job.el.querySelector('.card-bd').removeAttribute('aria-busy');
      job.el.querySelector('.card-refresh').classList.remove('spin');
      job.el.querySelector('.card-refresh').removeAttribute('aria-busy');
      queueLoadAnnouncement(job.src, result);
    }
    if (job.src._promise === job.promise) job.src._promise = null;
    job.resolve(result || { ok:false, shown:false, reason:'unknown' });
    updateSourceAlert();
    if (qInput.value.trim()) scheduleSearch();
    drainLoadQueue();
  }
}
function loadGridCards(grid){
  grid?.querySelectorAll('.card').forEach(el => {
    if (el._src._state !== 'error') enqueueLoad(el._src, el);
  });
}
function searchSources(){
  const cat = tabsBox.querySelector('.tab.on')?.dataset.cat || 'all';
  return cat === 'all' ? SOURCES : SOURCES.filter(src => src.cat === cat);
}
function alertSources(){
  return qInput.value.trim() ? searchSources() : SOURCES;
}
function loadAllCards(){
  searchSources().forEach(src => {
    if (src._state !== 'error') enqueueLoad(src, cardMap.get(src.id));
  });
}
let sourceAlertMuted = false; /* 用户主动关闭过失败汇总后，在出现新的失败来源前不再自动弹出 */
let sourceAlertMutedIds = new Set(); /* 关闭时已存在的失败来源集合 */
/* 本次刷新失败的榜单：无数据可展示（error），或仍在展示刷新失败时留下的缓存 / 上次数据（含重试期间） */
const isStale = src => src._state === 'error' || src._refreshError === true;
function updateSourceAlert(){
  const alert = $('#src-alert');
  if (!alert) return;
  const stale = alertSources().filter(isStale);
  const staleIds = new Set(SOURCES.filter(isStale).map(src => src.id));
  if (sourceAlertMuted){
    if (!staleIds.size) sourceAlertMuted = false;
    else if ([...staleIds].some(id => !sourceAlertMutedIds.has(id))) sourceAlertMuted = false;
  }
  const failed = stale.length;
  const searching = !!qInput.value.trim();
  const show = !sourceAlertMuted && (failed >= FAIL_ALERT_MIN || (searching && failed > 0));
  if (!show){
    alert.hidden = true;
    return;
  }
  alert.hidden = false;
  const text = $('#src-alert-text');
  if (text) text.textContent = searching
    ? `${failed} 个榜单来源失败，搜索结果可能不完整`
    : `${failed} 个榜单数据源暂时不可用，部分卡片显示缓存或错误状态`;
}
$('#src-alert-close')?.addEventListener('click', () => {
  sourceAlertMuted = true;
  sourceAlertMutedIds = new Set(SOURCES.filter(isStale).map(src => src.id));
  const alert = $('#src-alert');
  if (alert) alert.hidden = true;
});
$('#src-retry')?.addEventListener('click', () => {
  alertSources().filter(isStale)
    .forEach(src => enqueueLoad(src, cardMap.get(src.id), { force:true }));
});

/* 组装板块：分类标题 + 卡片 */
const catGrids = [];
let searchSnapshot = null; /* 搜索期间：{ tab: 清除后回到的分类, folded: 搜索前已折叠的分类 } */
function setGridFolded(grid, folded){
  grid.classList.toggle('folded', folded);
  const label = grid.previousElementSibling;
  if (!label) return;
  label.classList.toggle('folded', folded);
  const btn = label.querySelector('.cat-toggle');
  if (btn){
    btn.setAttribute('aria-expanded', String(!folded));
    btn.title = `${folded ? '展开' : '收起'}${btn.querySelector('.cat-name')?.textContent || ''}`;
  }
  if (!folded) revealInView();
  floatCheck();
}
let idx = 0;
CATS.forEach(cat => {
  const label = document.createElement('h2');
  label.className = 'cat-label reveal';
  label.dataset.cat = cat.id;
  label.innerHTML = `
    <button class="cat-toggle" type="button" aria-expanded="true" aria-controls="grid-${esc(cat.id)}" title="收起${esc(cat.name)}">
      <span class="bar" aria-hidden="true"></span>
      <span class="cat-name">${esc(cat.name)}</span>
      <span class="cat-en">${esc(cat.en)}</span>
      <svg class="cat-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>`;
  board.appendChild(label);
  const grid = document.createElement('div');
  grid.className = 'grid';
  grid.id = `grid-${cat.id}`;
  SOURCES.filter(s => s.cat === cat.id).forEach(s => {
    const el = buildCard(s);
    el.style.transitionDelay = (idx++ % 4) * 70 + 'ms';
    grid.appendChild(el);
  });
  board.appendChild(grid);
  catGrids.push(grid);
  label.querySelector('.cat-toggle').addEventListener('click', () => {
    const folded = !grid.classList.contains('folded');
    setGridFolded(grid, folded);
    if (!folded) loadGridCards(grid);
    if (qInput.value.trim() && searchSnapshot){
      if (folded) searchSnapshot.folded.add(grid);
      else searchSnapshot.folded.delete(grid);
    }
    if (qInput.value.trim()) scheduleSearch();
  });
});

/* 滚动浮现与按需加载：旧环境使用 loadNearViewport 兜底 */
function markRevealed(el){
  if (el.classList.contains('in')) return;
  el.classList.add('in');
  if (el.style.transitionDelay) setTimeout(() => { el.style.transitionDelay = ''; }, REVEAL_CLEAR_MS);
}
/* IntersectionObserver 可能延迟或不再回调（遮挡/内嵌 WebView/失焦），按视口位置补齐显现 */
function revealInView(){
  const vh = window.innerHeight || 900;
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.classList.contains('in')) return;
    if (!el.getClientRects().length) return;
    const r = el.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) markRevealed(el);
  });
}
if (typeof IntersectionObserver === 'function'){
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting){ markRevealed(en.target); io.unobserve(en.target); }
    });
  }, { threshold: .06 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const cardLoader = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      cardLoader.unobserve(en.target);
      enqueueLoad(en.target._src, en.target);
    });
  }, { rootMargin: `${VIEWPORT_MARGIN}px 0px`, threshold: .01 });
  cardMap.forEach(el => cardLoader.observe(el));
}else{
  document.querySelectorAll('.reveal').forEach(el => markRevealed(el));
}

/* 后台标签页/旧浏览器下 IntersectionObserver 可能延迟回调，首屏兜底加载 */
function loadNearViewport(){
  revealInView();
  const margin = VIEWPORT_MARGIN;
  const vh = window.innerHeight || 900;
  cardMap.forEach(el => {
    if (!el.getClientRects().length) return;
    const r = el.getBoundingClientRect();
    if (r.top < vh + margin && r.bottom > -margin && el._src._state !== 'error') enqueueLoad(el._src, el);
  });
}
window.addEventListener('load', loadNearViewport, { once:true });
let lazyScrollAt = 0;
window.addEventListener('scroll', () => {
  const now = performance.now();
  if (now - lazyScrollAt < SCROLL_THROTTLE_MS) return;
  lazyScrollAt = now;
  if (!SOURCES.some(src => src._state === 'idle')){ revealInView(); return; }
  loadNearViewport();
}, { passive:true });

/* ================= 分类页签 ================= */
const tabsBox = $('#tabs');
function setActiveTab(cat, load, restoreFoldedState = false){
  tabsBox.querySelectorAll('.tab').forEach(b => {
    const on = b.dataset.cat === cat;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  board.querySelectorAll('.card, .cat-label').forEach(el => el.classList.toggle('off', cat !== 'all' && el.dataset.cat !== cat));
  const activeBtn = [...tabsBox.querySelectorAll('.tab')].find(b => b.dataset.cat === cat);
  if (activeBtn) activeBtn.scrollIntoView({ inline:'center', block:'nearest' });
  if (cat !== 'all'){
    const grid = $('#grid-' + cat);
    if (grid){
      if (!restoreFoldedState){
        setGridFolded(grid, false);
        searchSnapshot?.folded.delete(grid);
      }
      if (load) loadGridCards(grid);
    }
  }
  /* 切换分类/恢复搜索范围会改变可见卡片，补齐视口内的显现状态 */
  revealInView();
}
function buildTabs(){
  const all = [{ id:'all', name:'全部', n: SOURCES.length }, ...CATS.map(c => ({ id:c.id, name:c.name, n: SOURCES.filter(s => s.cat === c.id).length }))];
  tabsBox.innerHTML = all.map((t,i) =>
    `<button class="tab${i===0?' on':''}" aria-pressed="${i===0}" data-cat="${esc(t.id)}">${esc(t.name)}<b>${t.n}</b></button>`).join('');
  tabsBox.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
    const searching = !!qInput.value.trim();
    if (searching && searchSnapshot) searchSnapshot.tab = btn.dataset.cat;
    setActiveTab(btn.dataset.cat, !searching);
    if (searching){
      const scopeName = btn.dataset.cat === 'all' ? '全部榜单' : (CATS.find(c => c.id === btn.dataset.cat)?.name || btn.dataset.cat);
      toast(`搜索范围为「${scopeName}」`);
      scheduleSearch();
    }
  }));
}
buildTabs();

/* ================= 搜索过滤 ================= */
const qInput = $('#q'), sstat = $('#sstat'), searchEmpty = $('#search-empty');
let searchFrame = 0;
function scheduleSearch(){
  if (searchFrame) return;
  const run = () => { searchFrame = 0; applySearch(); };
  searchFrame = requestAnimationFrame(run);
  /* rAF 不触发的环境下由定时器兜底执行，避免搜索过滤永久挂起 */
  setTimeout(() => { if (searchFrame){ cancelAnimationFrame(searchFrame); searchFrame = 0; run(); } }, SEARCH_FALLBACK_MS);
}
function applySearch(){
  const q = qInput.value.trim().toLowerCase();
  const searching = !!q;
  if (searching){
    if (searchSnapshot === null){
      searchSnapshot = { tab: tabsBox.querySelector('.tab.on')?.dataset.cat || 'all', folded: new Set(catGrids.filter(g => g.classList.contains('folded'))) };
      if (searchSnapshot.tab !== 'all'){
        setActiveTab('all', false);
        toast('搜索范围已切换到全部榜单');
      }
      /* 搜索期间临时展开已折叠分类；用户在此期间的折叠操作记入快照，不会被重复展开 */
      searchSnapshot.folded.forEach(g => setGridFolded(g, false));
    }
    loadAllCards();
  }else if (searchSnapshot !== null){
    const snapshot = searchSnapshot;
    searchSnapshot = null;
    setActiveTab(snapshot.tab, false, true);
    snapshot.folded.forEach(g => setGridFolded(g, true));
  }
  if (!searching) trimCollapsedLists();
  document.body.classList.toggle('searching', searching);
  document.querySelector('.search').classList.toggle('has', searching);
  let total = 0;
  cardMap.forEach(el => {
    const src = el._src;
    const inScope = !el.classList.contains('off');
    if (searching && inScope) ensureFullList(src, el);
    const ol = el.querySelector('.ranklist');
    if (!ol){ el.classList.toggle('search-hide', searching); return; }
    const lis = [...ol.querySelectorAll('.rk')];
    const ft = el.querySelector('.card-ft'), more = el.querySelector('.more');
    const hasRegion = el.classList.contains('has-region');
    const collapsed = ol.classList.contains('collapsed');
    const count = src?._count ?? lis.length;
    if (!searching || !inScope){
      el.classList.remove('search-hide');
      lis.forEach(li => li.classList.remove('hide', 'over'));
      if (ft && !hasRegion) ft.hidden = count <= SHOW;
      updateMore(more, !collapsed, count);
      return;
    }
    let hits = 0;
    lis.forEach(li => {
      const hit = (li._search ?? li.querySelector('.rk-t').textContent.toLowerCase()).includes(q);
      if (hit) hits++;
      li.classList.toggle('hide', !hit);
      li.classList.toggle('over', hit && collapsed && hits > SHOW);
    });
    total += hits;
    el.classList.toggle('search-hide', hits === 0);
    if (ft && !hasRegion) ft.hidden = !(hits > SHOW || (!collapsed && count > SHOW));
    updateMore(more, !collapsed, count, hits);
  });
  catGrids.forEach(grid => {
    const label = grid.previousElementSibling;
    const hasMatch = searching && [...grid.querySelectorAll('.card')].some(c => !c.classList.contains('off') && !c.classList.contains('search-hide'));
    grid.classList.toggle('search-hide', searching && !hasMatch);
    if (label) label.classList.toggle('search-hide', searching && !hasMatch);
  });
  const scope = searchSources();
  const pending = scope.some(s => s._state === 'queued' || s._state === 'loading');
  const failures = scope.filter(isStale).length;
  sstat.hidden = !searching;
  if (searching){
    const activeCat = tabsBox.querySelector('.tab.on')?.dataset.cat || 'all';
    if (pending) sstat.textContent = `搜索中 · ${total} 条`;
    else if (failures && total === 0) sstat.textContent = `搜索受限 · ${failures} 个`;
    else sstat.textContent = activeCat === 'all' ? `匹配 ${total} 条` : `当前分类 · ${total} 条`;
    sstat.title = failures ? `${failures} 个来源失败，结果可能不完整` : '';
  }
  searchEmpty.hidden = !(searching && total === 0);
  if (searching && total === 0){
    const emptyText = pending
      ? (scope.length === SOURCES.length ? '正在搜索全部榜单…' : '正在搜索当前分类…')
      : failures
        ? `有 ${failures} 个榜单数据源暂时不可用，暂时无法确认是否匹配，可稍后重试。`
        : '没有找到匹配的内容，试试更短的关键词。';
    /* 先写入文本再显示，保证 live region 读到最新内容 */
    if (searchEmpty.textContent !== emptyText) searchEmpty.textContent = emptyText;
    searchEmpty.hidden = false;
  }
  updateSourceAlert();
  if (!searching) flushOnlineRefresh();
  revealInView();
  floatCheck();
}
let searchTimer = null;
let composing = false;
qInput.addEventListener('compositionstart', () => { composing = true; });
qInput.addEventListener('compositionend', () => {
  composing = false;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(scheduleSearch, SEARCH_DEBOUNCE_MS);
});
qInput.addEventListener('input', e => {
  /* 输入法组词期间不触发过滤，避免拼音中间态抖动或误清空 */
  if (composing || e.isComposing) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(scheduleSearch, SEARCH_DEBOUNCE_MS);
});
$('#q-clr').addEventListener('click', () => {
  clearTimeout(searchTimer);
  qInput.value = '';
  applySearch();
  qInput.focus();
});
document.addEventListener('keydown', e => {
  /* 输入法组词期间的按键（中文输入场景）不触发快捷键，避免 Esc 误清空搜索 */
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== qInput && !dInfo.open){ e.preventDefault(); qInput.focus(); }
  if (e.key === 'Escape' && document.activeElement === qInput){
    clearTimeout(searchTimer);
    qInput.value='';
    applySearch();
    qInput.blur();
  }
});

/* ================= 滚动播报 ================= */
let tickerTimer = null;
let tickerIdle = 0;
let tickerIntroduced = false;
function scheduleTicker(){
  if (tickerTimer || tickerIdle) return;
  tickerTimer = setTimeout(() => {
    tickerTimer = null;
    if ('requestIdleCallback' in window){
      tickerIdle = requestIdleCallback(() => {
        tickerIdle = 0;
        buildTicker();
      }, { timeout: 1000 });
    }else{
      buildTicker();
    }
  }, TICKER_DELAY_MS);
}
function buildTicker(){
  const tops = SOURCES.filter(s => s._top);
  const track = $('#tk-track');
  const oldLinks = [...(track.firstElementChild?.querySelectorAll('.tk') || [])];
  const focusIndex = oldLinks.indexOf(document.activeElement);
  const focusSource = focusIndex >= 0 ? oldLinks[focusIndex].dataset.source : null;
  if (!tops.length){
    track.innerHTML = '<span class="tk-empty">正在汇聚全网热点…</span>';
    track.style.removeProperty('--dur');
    if (focusIndex >= 0) qInput.focus({ preventScroll:true });
    return;
  }
  const html = tops.map(s => {
    const icon = iconURL(s.id);
    return `<a class="tk" data-source="${esc(s.id)}"${s.lang ? ` lang="${esc(s.lang)}"` : ''} href="${esc(safeURL(s._top.url))}" target="_blank" rel="noopener noreferrer"><i class="${icon ? '' : 'noicon'}" style="--pc:${esc(s.color)}">${icon ? `<img src="${esc(icon)}" alt="" loading="lazy">` : ''}<b>${esc(s._top.char)}</b></i>${esc(s._top.title)}</a>`;
  }).join('');
  track.style.setProperty('--dur', Math.max(60, tops.length * 5) + 's');
  if (!tickerIntroduced){
    tickerIntroduced = true;
    const bar = track.closest('.ticker');
    if (bar){
      bar.classList.add('tk-enter');
      setTimeout(() => bar.classList.remove('tk-enter'), 700);
    }
  }
  track.innerHTML = `<div class="tk-group">${html}</div><div class="tk-group" aria-hidden="true" inert>${html}</div>`;
  /* 第二组仅用于跑马灯无缝衔接：inert 使其不可聚焦；不支持 inert 的旧浏览器移除副本链接的可聚焦性 */
  if (!('inert' in HTMLElement.prototype)){
    track.lastElementChild.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
  }
  track.querySelectorAll('.tk i img').forEach(img => watchIconFallback(img, img.parentElement));
  if (focusIndex >= 0){
    const links = [...track.firstElementChild.querySelectorAll('.tk')];
    const next = links.find(a => a.dataset.source === focusSource) || links[Math.min(focusIndex, links.length - 1)];
    next?.focus({ preventScroll:true });
  }
}
const tkView = document.querySelector('.tk-view');
if (tkView){
  let tkResume = 0;
  const pauseTicker = () => {
    clearTimeout(tkResume);
    const track = $('#tk-track');
    if (track) track.style.animationPlayState = 'paused';
  };
  const resumeTicker = () => {
    clearTimeout(tkResume);
    tkResume = setTimeout(() => {
      const track = $('#tk-track');
      if (track) track.style.animationPlayState = '';
    }, TICKER_RESUME_MS);
  };
  tkView.addEventListener('touchstart', pauseTicker, { passive:true });
  tkView.addEventListener('touchend', resumeTicker, { passive:true });
  tkView.addEventListener('touchcancel', resumeTicker, { passive:true });
}

/* ================= 加载与自动刷新 ================= */
let nextAt = Date.now() + REFRESH_MS;
let refreshing = false;
let refreshAfterOnline = false; /* 保留待补刷意图，直到交互结束且刷新可以启动 */
function flushOnlineRefresh(){
  if (!refreshAfterOnline || refreshing || qInput.value.trim() || dInfo.open) return;
  refreshAfterOnline = false;
  if (Date.now() > nextAt || SOURCES.some(isStale)) refreshAll(true, true, true);
}
let silentSkips = 0;
async function refreshAll(silent, force = true, onlyLoaded = false){
  if (refreshing) return;
  if (silent && (qInput.value.trim() || dInfo.open)){
    /* 搜索或弹窗打开期间暂缓自动刷新；连续 2 次后强制执行，避免数据无限期停更 */
    if (++silentSkips < 3){
      nextAt = Date.now() + REFRESH_MS;
      return;
    }
  }
  silentSkips = 0;
  refreshing = true;
  const btn = $('#btn-refresh');
  btn.classList.add('spin');
  btn.setAttribute('aria-busy', 'true');
  try{
    const targets = onlyLoaded
      ? SOURCES.filter(s => s._state === 'loaded' || s._state === 'error')
      : SOURCES;
    /* 先批量读取位置再排序，避免比较器内逐次 getBoundingClientRect 造成反复强制重排 */
    const ordered = targets.map(src => {
      const el = cardMap.get(src.id);
      return { src, top: el && el.offsetParent !== null ? el.getBoundingClientRect().top : Infinity };
    }).sort((a, b) => a.top - b.top).map(x => x.src);
    const results = await Promise.all(ordered.map(src => enqueueLoad(src, cardMap.get(src.id), { force })));
    const failedPairs = results.map((r, i) => ({ r, src: ordered[i] })).filter(x => x.r && !x.r.ok && !x.r.superseded);
    const okCount = results.filter(r => r?.ok).length;
    buildTicker();
    nextAt = Date.now() + REFRESH_MS;
    if (!silent){
      const time = new Date().toTimeString().slice(0,5);
      if (failedPairs.length){
        const names = failedPairs.map(x => x.src.name);
        const label = names.slice(0, 2).join('、') + (names.length > 2 ? ' 等' : '');
        toast(`已更新 ${okCount} 个，${failedPairs.length} 个失败：${label}`);
      }else{
        toast('已更新 · ' + time);
      }
    }
  }finally{
    btn.classList.remove('spin');
    btn.removeAttribute('aria-busy');
    refreshing = false;
    flushOnlineRefresh();
  }
}
$('#btn-refresh').addEventListener('click', () => refreshAll());

/* 单一定时器驱动时钟、运行时长与刷新倒计时；后台标签页跳过 DOM 写入，回前台由 visibilitychange 补刷 */
function tickSecond(){
  if (document.hidden) return;
  tickClock();
  tickUptime();
  const left = Math.max(0, nextAt - Date.now());
  $('#cd').textContent = pad(Math.floor(left/60000)) + ':' + pad(Math.floor(left%60000/1000));
  if (left <= 0) refreshAll(true, true, true);
}
setInterval(tickSecond, 1000);

/* 切回标签页时若已过期则刷新已加载卡片 */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() > nextAt) refreshAll(true, true, true);
});
window.addEventListener('offline', () => toast('网络已断开，数据可能不是最新'));
window.addEventListener('online', () => {
  toast('网络已恢复');
  /* 恢复联网立即补刷：已过刷新点，或存在失败 / 仍在展示缓存与上次数据的榜单 */
  if (refreshing || Date.now() > nextAt || SOURCES.some(isStale)){
    refreshAfterOnline = true;
    flushOnlineRefresh();
  }
});
/* 后台标签页暂停顶栏火线动画 */
const heatline = document.querySelector('.heatline');
document.addEventListener('visibilitychange', () => {
  if (heatline) heatline.style.animationPlayState = document.hidden ? 'paused' : '';
});

/* ================= 一键到顶 / 到底 ================= */
const fTop = $('#f-top'), fBot = $('#f-bottom');
let fTick = false;
function floatCheck(){
  if (fTick) return;
  fTick = true;
  const run = () => {
    fTick = false;
    const y = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const showTop = y > FLOAT_TOP_MIN || document.activeElement === fTop;
    const showBot = (max > FLOAT_BOTTOM_SPAN && y < max - FLOAT_TOP_MIN) || document.activeElement === fBot;
    fTop.classList.toggle('show', showTop);
    fBot.classList.toggle('show', showBot);
    /* 隐藏时移出 Tab 顺序，避免键盘焦点停在不可见的按钮上 */
    fTop.tabIndex = showTop ? 0 : -1;
    fBot.tabIndex = showBot ? 0 : -1;
  };
  requestAnimationFrame(run);
  /* rAF 失效环境下由定时器接管，避免浮钮状态停留在旧布局 */
  setTimeout(() => { if (fTick) run(); }, FLOAT_FALLBACK_MS);
}
window.addEventListener('scroll', floatCheck, { passive:true });
window.addEventListener('resize', floatCheck);
fTop.addEventListener('focusout', floatCheck);
fBot.addEventListener('focusout', floatCheck);
/* 折叠/搜索/卡片渲染会改变页面高度：监听 #board 尺寸变化并在布局操作后重算 */
if (typeof ResizeObserver === 'function'){
  new ResizeObserver(() => floatCheck()).observe(board);
}
floatCheck();
const scrollBehavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
fTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:scrollBehavior() }));
fBot.addEventListener('click', () => window.scrollTo({ top:document.documentElement.scrollHeight, behavior:scrollBehavior() }));

/* ================= 免责声明弹窗 ================= */
const dInfo = $('#d-info'), dTrigger = $('#d-trigger');
let bodyPad = '';
function openInfo(){
  bodyPad = document.body.style.paddingRight;
  const sbw = window.innerWidth - document.documentElement.clientWidth;
  if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
  document.body.classList.add('dinfo-open');
  dInfo.showModal();
}
function closeInfo(){ dInfo.close(); }
dTrigger.addEventListener('click', openInfo);
$('#d-close').addEventListener('click', closeInfo);
$('#d-ok').addEventListener('click', closeInfo);
dInfo.addEventListener('close', () => {
  document.body.classList.remove('dinfo-open');
  document.body.style.paddingRight = bodyPad;
  dTrigger.focus();
  flushOnlineRefresh();
  flushLoadAnnouncements();
});
dInfo.addEventListener('click', e => {
  if (!dInfo.open) return;
  const r = dInfo.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeInfo();
});

/* 首屏卡片由 IntersectionObserver 按视口按需加载 */
loadNearViewport();
