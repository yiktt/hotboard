/* ================= 数据源配置 ================= */
const CATS = [
  { id:'hot',    name:'综合热搜', en:'TRENDING' },
  { id:'tech',   name:'科技开发', en:'TECH & DEV' },
  { id:'global', name:'海外视野', en:'GLOBAL' },
  { id:'news',   name:'新闻资讯', en:'NEWS' },
  { id:'fun',    name:'影音娱乐', en:'ENTERTAINMENT' },
];
/* X 趋势可选地区：id 对应 getdaytrends 的国家/地区页 */
const X_REGIONS = [
  { id:'worldwide', name:'全球' },
  { id:'united-states', name:'美国' },
  { id:'japan', name:'日本' },
  { id:'korea', name:'韩国' },
  { id:'united-kingdom', name:'英国' },
  { id:'france', name:'法国' },
  { id:'germany', name:'德国' },
  { id:'canada', name:'加拿大' },
  { id:'australia', name:'澳大利亚' },
  { id:'india', name:'印度' },
  { id:'singapore', name:'新加坡' },
  { id:'malaysia', name:'马来西亚' },
  { id:'thailand', name:'泰国' },
  { id:'vietnam', name:'越南' },
  { id:'philippines', name:'菲律宾' },
  { id:'indonesia', name:'印度尼西亚' },
  { id:'brazil', name:'巴西' },
  { id:'mexico', name:'墨西哥' },
  { id:'spain', name:'西班牙' },
  { id:'italy', name:'意大利' },
  { id:'netherlands', name:'荷兰' },
  { id:'turkey', name:'土耳其' },
  { id:'russia', name:'俄罗斯' },
  { id:'saudi-arabia', name:'沙特阿拉伯' },
  { id:'united-arab-emirates', name:'阿联酋' },
  { id:'south-africa', name:'南非' },
  { id:'nigeria', name:'尼日利亚' },
  { id:'pakistan', name:'巴基斯坦' },
  { id:'argentina', name:'阿根廷' },
  { id:'algeria', name:'阿尔及利亚' },
  { id:'austria', name:'奥地利' },
  { id:'bahrain', name:'巴林' },
  { id:'belarus', name:'白俄罗斯' },
  { id:'belgium', name:'比利时' },
  { id:'chile', name:'智利' },
  { id:'colombia', name:'哥伦比亚' },
  { id:'denmark', name:'丹麦' },
  { id:'dominican-republic', name:'多米尼加' },
  { id:'ecuador', name:'厄瓜多尔' },
  { id:'egypt', name:'埃及' },
  { id:'ghana', name:'加纳' },
  { id:'greece', name:'希腊' },
  { id:'guatemala', name:'危地马拉' },
  { id:'ireland', name:'爱尔兰' },
  { id:'israel', name:'以色列' },
  { id:'jordan', name:'约旦' },
  { id:'kenya', name:'肯尼亚' },
  { id:'kuwait', name:'科威特' },
  { id:'latvia', name:'拉脱维亚' },
  { id:'lebanon', name:'黎巴嫩' },
  { id:'new-zealand', name:'新西兰' },
  { id:'norway', name:'挪威' },
  { id:'oman', name:'阿曼' },
  { id:'panama', name:'巴拿马' },
  { id:'peru', name:'秘鲁' },
  { id:'poland', name:'波兰' },
  { id:'portugal', name:'葡萄牙' },
  { id:'puerto-rico', name:'波多黎各' },
  { id:'qatar', name:'卡塔尔' },
  { id:'sweden', name:'瑞典' },
  { id:'switzerland', name:'瑞士' },
  { id:'ukraine', name:'乌克兰' },
  { id:'venezuela', name:'委内瑞拉' },
];
/* App Store 可选地区：id 为 Apple 商店国家/地区代码 */
const APP_REGIONS = [
  { id:'cn', name:'中国大陆' },
  { id:'hk', name:'中国香港' },
  { id:'tw', name:'中国台湾' },
  { id:'us', name:'美国' },
  { id:'jp', name:'日本' },
  { id:'kr', name:'韩国' },
  { id:'gb', name:'英国' },
  { id:'ca', name:'加拿大' },
  { id:'au', name:'澳大利亚' },
  { id:'sg', name:'新加坡' },
  { id:'my', name:'马来西亚' },
  { id:'th', name:'泰国' },
  { id:'vn', name:'越南' },
  { id:'ph', name:'菲律宾' },
  { id:'id', name:'印度尼西亚' },
  { id:'in', name:'印度' },
  { id:'de', name:'德国' },
  { id:'fr', name:'法国' },
  { id:'it', name:'意大利' },
  { id:'es', name:'西班牙' },
  { id:'nl', name:'荷兰' },
  { id:'se', name:'瑞典' },
  { id:'no', name:'挪威' },
  { id:'dk', name:'丹麦' },
  { id:'fi', name:'芬兰' },
  { id:'pl', name:'波兰' },
  { id:'tr', name:'土耳其' },
  { id:'ru', name:'俄罗斯' },
  { id:'br', name:'巴西' },
  { id:'mx', name:'墨西哥' },
  { id:'ar', name:'阿根廷' },
  { id:'za', name:'南非' },
  { id:'ae', name:'阿联酋' },
  { id:'sa', name:'沙特阿拉伯' },
];
/* cid = codelife 榜单 ID；api = 自定义官方接口；feed = RSS 地址；nohot = 热度值无意义时不显示；home = 官方热榜页 */
const SOURCES = [
  { id:'weibo',      cat:'hot',    name:'微博热搜',      char:'微', color:'#e6162d', sub:'随时随地发现新鲜事',   cid:'KqndgxeLl9',        home:'https://s.weibo.com/top/summary' },
  { id:'zhihu',      cat:'hot',    name:'知乎热榜',      char:'知', color:'#0084ff', sub:'有问题 就会有答案',    cid:'mproPpoq6O',        home:'https://www.zhihu.com/hot' },
  { id:'baidu',      cat:'hot',    name:'百度热点',      char:'百', color:'#2932e1', sub:'实时热点榜',           cid:'Jb0vmloB1G',        home:'https://top.baidu.com/board?tab=realtime' },
  { id:'toutiao',    cat:'hot',    name:'头条热榜',      char:'头', color:'#f85959', sub:'信息创造价值',         cid:'toutiao', home:'https://www.toutiao.com/' },
  { id:'wechat',     cat:'hot',    name:'微信热文',      char:'信', color:'#07c160', sub:'24h 热门公众号文章',   cid:'WnBe01o371',                     home:'https://weixin.qq.com/' },
  { id:'smzdm',      cat:'hot',    name:'什么值得买',    char:'值', color:'#e02727', sub:'好文 · 好价榜',        cid:'K7GdagpoQy',                     home:'https://www.smzdm.com/' },
  { id:'tieba',      cat:'hot',    name:'百度贴吧',      char:'贴', color:'#3085d6', sub:'热议话题榜',           cid:'Om4ejxvxEN',        home:'https://tieba.baidu.com/' },
  { id:'sinahot',    cat:'hot',    name:'新浪热榜',      char:'新', color:'#f6842e', sub:'实时热点榜',           api:'sina-hot',                        home:'https://news.sina.com.cn/' },
  { id:'netease',    cat:'hot',    name:'网易新闻',      char:'网', color:'#d0021b', sub:'热点新闻榜',           api:'netease', nohot:true,            home:'https://news.163.com/' },
  { id:'github',     cat:'tech',   name:'GitHub 趋势',   char:'G',  color:'#8250df', sub:'Trending Today',      cid:'rYqoXQ8vOD',       home:'https://github.com/trending' },
  { id:'juejin',     cat:'tech',   name:'掘金',          char:'掘', color:'#1e80ff', sub:'本周最热技术文章',     cid:'QaqeEaVe9R',       home:'https://juejin.cn/hot' },
  { id:'sspai',      cat:'tech',   name:'少数派',        char:'少', color:'#e64552', sub:'高质量数字消费指南',   cid:'Y2KeDGQdNP',   home:'https://sspai.com/' },
  { id:'ithome',     cat:'tech',   name:'IT之家',        char:'IT', color:'#d22222', sub:'科技资讯日榜',         cid:'74Kvx59dkx',                     home:'https://www.ithome.com/' },
  { id:'kr36',       cat:'tech',   name:'36氪',          char:'36', color:'#0068ff', sub:'24 小时热榜',          cid:'Q1Vd5Ko85R',         home:'https://36kr.com/hot-list/catalog' },
  { id:'csdn',       cat:'tech',   name:'CSDN',          char:'C',  color:'#fc5531', sub:'综合热榜',             cid:'DgeyrgMoZq',                     home:'https://blog.csdn.net/rank/list' },
  { id:'zcool',      cat:'tech',   name:'站酷',          char:'酷', color:'#e07b00', sub:'热门设计作品榜',       cid:'VaobJ88oAj',                     home:'https://www.zcool.com.cn/' },
  { id:'huxiu',      cat:'tech',   name:'虎嗅',          char:'虎', color:'#d0021b', sub:'24小时热文',           cid:'5VaobgvAj1',                     home:'https://www.huxiu.com/' },
  { id:'oschina',    cat:'tech',   name:'开源中国',      char:'开', color:'#00a062', sub:'热门资讯',             cid:'rYqoXZzdOD', nohot:true,         home:'https://www.oschina.net/' },
  { id:'renren',     cat:'tech',   name:'人人都是产品经理', char:'人', color:'#1e88e5', sub:'热门文章榜',         cid:'20MdKx4ew1', nohot:true,         home:'https://www.woshipm.com/' },
  /* 海外视野：境外平台，经公开接口或代理获取数据 */
  { id:'phunt',      cat:'global', name:'Product Hunt',  char:'P',  color:'#da552f', sub:'今日新品榜',           cid:'LBwdG0jePx', nohot:true,         home:'https://www.producthunt.com/' },
  { id:'appstore',   cat:'global', name:'App Store',     char:'A',  color:'#0d96f6', sub:'热门免费应用榜',       api:'appstore', region:'us', regions:APP_REGIONS, nohot:true, home:'https://apps.apple.com/us/charts/iphone' },
  { id:'hackernews', lang:'en', cat:'global', name:'Hacker News',   char:'HN', color:'#ff6600', sub:'Front Page 首页',      api:'hn',                             home:'https://news.ycombinator.com/' },
  { id:'devto', lang:'en',      cat:'global', name:'dev.to',        char:'D',  color:'#3b49df', sub:'本周热门文章',         api:'devto',                          home:'https://dev.to/' },
  { id:'x',          cat:'global', name:'X 趋势',        char:'X',  color:'#0f1419', sub:'全球实时趋势',         api:'x', region:'united-states', regions:X_REGIONS, home:'https://x.com/explore' },
  /* 海外媒体：经 Redocly 代理读取官方 RSS，按发布时间展示 */
  { id:'bbc', lang:'en',        cat:'global', name:'BBC 新闻',      char:'BBC', color:'#bb1919', sub:'World News 国际新闻',  api:'rss', nohot:true, feed:'https://feeds.bbci.co.uk/news/world/rss.xml', home:'https://www.bbc.com/news/world' },
  { id:'nyt', lang:'en',        cat:'global', name:'纽约时报',      char:'NYT', color:'#000000', sub:'World 国际新闻',       api:'rss', nohot:true, feed:'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', home:'https://www.nytimes.com/section/world' },
  { id:'guardian', lang:'en',   cat:'global', name:'卫报',          char:'卫',  color:'#052962', sub:'World 国际新闻',       api:'rss2json', nohot:true, feed:'https://www.theguardian.com/world/rss', home:'https://www.theguardian.com/world' },
  { id:'aljazeera', lang:'en',  cat:'global', name:'半岛电视台',    char:'半',  color:'#f7a800', sub:'国际新闻头条',         api:'rss', nohot:true, feed:'https://www.aljazeera.com/xml/rss/all.xml', home:'https://www.aljazeera.com/' },
  { id:'npr', lang:'en',        cat:'global', name:'NPR',           char:'NPR', color:'#d71920', sub:'Top Stories 头条新闻', api:'rss', nohot:true, feed:'https://feeds.npr.org/1001/rss.xml', home:'https://www.npr.org/sections/news/' },
  { id:'dw', lang:'en',         cat:'global', name:'德国之声',      char:'DW',  color:'#0091d5', sub:'World 国际新闻',       api:'rss', nohot:true, feed:'https://rss.dw.com/rdf/rss-en-world', home:'https://www.dw.com/en/world/s-1429' },
  { id:'txnews',     cat:'news',   name:'腾讯新闻·热问', char:'腾', color:'#12b7f5', sub:'全网热议话题',         cid:'12owgX0oNV',   home:'https://news.qq.com/' },
  { id:'sina',       cat:'news',   name:'新浪财经',      char:'新', color:'#f6842e', sub:'点击量排行',           cid:'rx9ozj7oXb', home:'https://finance.sina.com.cn/' },
  { id:'cbn',        cat:'news',   name:'第一财经',      char:'第', color:'#c0392b', sub:'新闻排行周榜',         cid:'0MdKam4ow1',                     home:'https://www.yicai.com/' },
  { id:'xueqiu',     cat:'news',   name:'雪球',          char:'雪', color:'#0089e0', sub:'今日投资话题',         cid:'X12owXzvNV',       home:'https://xueqiu.com/' },
  { id:'thepaper',   cat:'news',   name:'澎湃新闻',      char:'澎', color:'#e66a2c', sub:'热点新闻榜',           api:'thepaper', nohot:true,           home:'https://www.thepaper.cn/' },
  { id:'chinanews',  cat:'news',   name:'中国新闻网',    char:'中', color:'#c8102e', sub:'即时新闻',             api:'rss', nohot:true, feed:'https://www.chinanews.com.cn/rss/scroll-news.xml', home:'https://www.chinanews.com.cn/' },
  { id:'wallstreetcn', cat:'news', name:'华尔街见闻',    char:'华', color:'#d0021b', sub:'热门资讯',             cid:'G2me3ndwjq',                     home:'https://wallstreetcn.com/' },
  { id:'bili',       cat:'fun',    name:'哔哩哔哩',      char:'B',  color:'#fb7299', sub:'全站日榜',             cid:'74KvxwokxM',     home:'https://www.bilibili.com/v/popular/rank/all' },
  { id:'douyin',     cat:'fun',    name:'抖音热点',      char:'抖', color:'#fe2c55', sub:'热门视频榜',           cid:'DpQvNABoNE',       home:'https://www.douyin.com/hot' },
  { id:'douban',     cat:'fun',    name:'豆瓣电影',      char:'豆', color:'#42bd56', sub:'新片榜',               api:'douban',                        home:'https://movie.douban.com/chart' },
  { id:'hupu',       cat:'fun',    name:'虎扑步行街',    char:'虎', color:'#c7232c', sub:'步行街热帖',           cid:'G47o8weMmN',         home:'https://bbs.hupu.com/all-gambia' },
  { id:'weread',     cat:'fun',    name:'微信读书',      char:'读', color:'#00a99d', sub:'总榜',                 cid:'4KvxEX0dkx',                     home:'https://weread.qq.com/' },
  { id:'dongqiudi',  cat:'fun',    name:'懂球帝',        char:'球', color:'#16a34a', sub:'足球热点榜',           cid:'n3moBE1eN5', nohot:true,         home:'https://www.dongqiudi.com/' },
  { id:'kuaishou',   cat:'fun',    name:'快手',          char:'快', color:'#ff5000', sub:'快手热榜',             cid:'MZd7PrPerO',                     home:'https://www.kuaishou.com/' },
  { id:'maoyan',     cat:'fun',    name:'猫眼电影',      char:'猫', color:'#ef4238', sub:'电影热度榜',           cid:'9JndkpJe3V', nohot:true,         home:'https://www.maoyan.com/' },
  { id:'imdb',       cat:'fun',    name:'IMDb',          char:'IMDb', color:'#f5c518', sub:'Most Popular 影视榜', api:'cinemeta', nohot:true,          home:'https://www.imdb.com/chart/moviemeter/' },
];

/* 官方图标（本地资源，加载失败时回退为字符徽标） */
const ICONS = {
  weibo:'weibo.svg',       zhihu:'zhihu.png',       baidu:'baidu.png',       toutiao:'toutiao.png',
  wechat:'wechat.svg',     smzdm:'smzdm.jpg',       tieba:'tieba.jpg',       github:'github.png',
  juejin:'juejin.svg',     sspai:'sspai.png',       ithome:'ithome.png',     kr36:'kr36.jpg',
  csdn:'csdn.svg',         zcool:'zcool.svg',       phunt:'phunt.svg',       appstore:'appstore.png',
  hackernews:'hackernews.ico', devto:'devto.svg',   txnews:'txnews.png',     sina:'sina.png',
  cbn:'cbn.png',           xueqiu:'xueqiu.jpg',     bili:'bili.png',         douyin:'douyin.png',
  douban:'douban.svg',     hupu:'hupu.png',         weread:'weread.svg',     dongqiudi:'dongqiudi.png',
  x:'x.svg',               bbc:'bbc.svg',           nyt:'newyorktimes.svg',  guardian:'theguardian.svg',
  aljazeera:'aljazeera.png', npr:'npr.png',         dw:'dw.png',
  sinahot:'sinahot.jpg',   netease:'netease.jpg',   huxiu:'huxiu.jpg',       oschina:'oschina.jpg',
  renren:'renren.jpg',     thepaper:'thepaper.jpg', chinanews:'chinanews.jpg', wallstreetcn:'wallstreetcn.jpg',
  kuaishou:'kuaishou.jpg', maoyan:'maoyan.jpg',    imdb:'imdb.svg',
};
const iconURL = id => ICONS[id] ? `icons/${ICONS[id]}` : '';

/* ================= 运行参数 ================= */
const REFRESH_MS = 5 * 60 * 1000;
const SHOW = 10;
const LOAD_CONCURRENCY = 6;
const CACHE_PREFIX = 'hotboard-cache-v1:';
const SEARCH_DEBOUNCE_MS = 120;  /* 搜索输入防抖 */
const SCROLL_THROTTLE_MS = 150;  /* 滚动兜底加载节流 */
const REGION_DEBOUNCE_MS = 350;  /* 地区切换刷新去抖 */
const VIEWPORT_MARGIN = 600;     /* 视口预加载边距 */
const FAIL_ALERT_MIN = 3;        /* 失败提示条显示的失败数阈值 */
const REVEAL_CLEAR_MS = 700;     /* 浮现过渡完成后清除卡片入场延迟 */
const FLOAT_TOP_MIN = 420;       /* 页面滚过该距离才显示回顶按钮 */
const FLOAT_BOTTOM_SPAN = 600;   /* 页面高度超过该值才显示到底部按钮 */
const ANNOUNCE_BATCH_MS = 500;   /* 加载结果合并播报的批处理窗口 */
const RENDER_WATCHDOG_MS = 300;  /* 渲染看门狗轮询间隔 */
const RENDER_STALL_MS = 500;     /* 出队间隔超过该值视为 rAF 未推进 */
const TICKER_DELAY_MS = 300;     /* 头部播报延迟重建 */
const TICKER_RESUME_MS = 2500;   /* 触屏轻触后恢复跑马灯 */
const SEARCH_FALLBACK_MS = 200;  /* rAF 失效时搜索过滤兜底延迟 */
const FLOAT_FALLBACK_MS = 200;   /* rAF 失效时浮钮状态兜底延迟 */

/* 时间戳绕过 CDN 缓存，减少榜单滞后 */
const API_CODELIFE = id => `https://api.codelife.cc/api/top/list?lang=cn&id=${encodeURIComponent(id)}&_=${Date.now()}`;
const API_HN       = 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20';
const API_DEVTO    = 'https://dev.to/api/articles?top=7&per_page=20';
/* 豆瓣官方接口未开放 CORS，经 Redocly 公共代理读取官方页面 */
const API_DOUBAN     = 'https://cors.redoc.ly/https://movie.douban.com/chart';
const API_DOUBAN_HOT = 'https://cors.redoc.ly/https://movie.douban.com/j/search_subjects?type=movie&tag=%E7%83%AD%E9%97%A8&page_limit=20&page_start=0';
/* X 官方未提供浏览器可用的趋势接口，读取 getdaytrends 的全球/各地区趋势页 */
const API_X          = 'https://cors.redoc.ly/https://getdaytrends.com/';
/* App Store 分区免费榜：iTunes RSS 未开放 CORS，经 Redocly 代理读取 */
const API_ITUNES     = cc => `https://cors.redoc.ly/https://itunes.apple.com/${encodeURIComponent(cc)}/rss/topfreeapplications/limit=${SHOW}/json`;
/* 综合与新闻热榜：读取平台公开榜单接口，经 Redocly 代理 */
function sinaDay(d = new Date()){
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(d);
  const pick = type => parts.find(p => p.type === type)?.value || '';
  return pick('year') + pick('month') + pick('day');
}
const API_SINA_HOT   = () => {
  const day = sinaDay();
  return `https://cors.redoc.ly/https://top.news.sina.com.cn/ws/GetTopDataList.php?top_type=day&top_cat=www_www_all_suda_suda&top_time=${day}&top_show_num=50&top_order=DESC&js_var=all_1_data`;
};
const API_NETEASE    = 'https://cors.redoc.ly/https://m.163.com/fe/api/hot/news/flow';
const API_THEPAPER   = 'https://cors.redoc.ly/https://cache.thepaper.cn/contentapi/wwwIndex/rightSidebar';
/* 卫报拒绝 Redocly 代理（403）；rss2json 支持 CORS，将 RSS 转为 JSON 读取 */
const API_RSS2JSON   = feed => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`;
/* IMDb 的 Codelife 榜单已返回空数组；改用 Cinemeta 公开榜单 JSON（含 IMDb ID 与评分），使用其最终地址避免重定向 */
const API_CINEMETA   = 'https://cinemeta-catalogs.strem.io/top/catalog/movie/top.json';

/* 已确认支持 HTTPS 的来源域名：上游偶尔返回 http:// 链接，按域名升级；其余 http:// 链接保持原样 */
const HTTPS_HOSTS = new Set(['post.smzdm.com', 'tieba.baidu.com']);
function upgradeURL(url){
  if (!/^http:\/\//i.test(url)) return url;
  try{
    return HTTPS_HOSTS.has(new URL(url).hostname) ? 'https://' + url.slice(7) : url;
  }catch(e){
    return url;
  }
}
function cleanItems(arr){
  if (!Array.isArray(arr)) return [];
  return arr.map(it => {
    if (!it || typeof it !== 'object') return null;
    const title = String(it.title ?? '').replace(/\s+/g,' ').trim();
    const url = upgradeURL(String(it.url ?? '').trim());
    if (!title || !/^https?:\/\//i.test(url)) return null;
    return { title, url, hot: it.hot ?? '', score: it.score ?? '' };
  }).filter(Boolean).slice(0, 100);
}
function cacheKey(src){
  return CACHE_PREFIX + src.id + (src.region ? ':' + src.region : '');
}
function readCache(src){
  try{
    const raw = sessionStorage.getItem(cacheKey(src));
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Number.isFinite(data.t)) return null;
    const items = cleanItems(data.items);
    return items.length ? { t:data.t, items } : null;
  }catch(e){
    return null;
  }
}
function writeCache(src, items){
  try{
    sessionStorage.setItem(cacheKey(src), JSON.stringify({ t: Date.now(), items }));
  }catch(e){
    try{
      for (let i = sessionStorage.length - 1; i >= 0; i--){
        const key = sessionStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) sessionStorage.removeItem(key);
      }
      sessionStorage.setItem(cacheKey(src), JSON.stringify({ t: Date.now(), items }));
    }catch(_){}
  }
}
/* 带超时与外部中止信号的 fetch；getJSON / getText 为其薄封装 */
async function request(url, { timeout = 12000, accept = 'application/json', asText = false, signal } = {}){
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const onAbort = () => ctrl.abort();
  if (signal){ signal.aborted ? ctrl.abort() : signal.addEventListener('abort', onAbort, { once:true }); }
  try{
    const res = await fetch(url, { signal: ctrl.signal, headers:{ Accept: accept } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return asText ? await res.text() : await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
const getJSON = (url, timeout, signal) => request(url, { timeout, signal });
const getText = (url, timeout, accept, signal) => request(url, { timeout, accept, asText:true, signal });
/* ================= 数据源加载 ================= */
async function loadDouban(_src, signal){
  try{
    const html = await getText(API_DOUBAN, 15000, 'text/html', signal);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const title = [...doc.querySelectorAll('h2')].find(el => el.textContent.includes('豆瓣新片榜'));
    const section = title?.closest('.article') || doc.querySelector('.article');
    const items = section ? [...section.querySelectorAll('.item')].map(row => {
      const link = row.querySelector('a.nbg') || row.querySelector('.pl2 a');
      const href = link?.getAttribute('href') || '';
      return {
        title: (link?.getAttribute('title') || link?.querySelector('img')?.alt || '').trim(),
        /* DOMParser 文档继承当前页面 base URL，相对链接需显式按豆瓣域名解析，避免指向本站 */
        url: href ? new URL(href, 'https://movie.douban.com/chart').href : '',
        score: row.querySelector('.rating_nums')?.textContent.trim() || '',
      };
    }).filter(it => it.title && it.url) : [];
    if (items.length) return items;
  }catch(e){
    if (signal?.aborted) throw e;
    console.warn('[hotboard] 豆瓣页面解析失败，尝试热门接口', e?.name === 'AbortError' ? '请求超时' : e);
  }
  const j = await getJSON(API_DOUBAN_HOT, 12000, signal);
  if (j && Array.isArray(j.subjects) && j.subjects.length){
    return j.subjects.map(it => ({ title: it.title, url: it.url, score: it.rate || '' }));
  }
  throw new Error('豆瓣数据异常');
}
async function loadX(src, signal){
  const region = src.region || 'united-states';
  const slug = region !== 'worldwide' ? `${region}/` : '';
  const html = await getText(API_X + slug, 15000, 'text/html', signal);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...doc.querySelectorAll('#trends tr, #moreTrends tr')].filter(row => row.querySelector('th.pos'));
  const items = rows.map(row => {
    const title = row.querySelector('td.main a')?.textContent.trim() || '';
    return {
      title,
      url: `https://x.com/search?q=${encodeURIComponent(title)}&src=trend_click&f=top`,
    };
  }).filter(it => it.title).slice(0, SHOW);
  if (items.length) return items;
  throw new Error('X 趋势数据异常');
}
async function loadAppStore(src, signal){
  const j = await getJSON(API_ITUNES(src.region || 'us'), 20000, signal);
  const entries = j?.feed?.entry;
  if (Array.isArray(entries) && entries.length){
    return entries.map(e => {
      const links = Array.isArray(e.link) ? e.link : [e.link];
      const alt = links.find(l => l?.attributes?.rel === 'alternate') || links[0];
      return {
        title: e['im:name']?.label || '',
        url: e.id?.label || alt?.attributes?.href || '',
      };
    }).filter(it => it.title && it.url).slice(0, SHOW);
  }
  throw new Error('App Store 数据异常');
}
async function loadSinaHot(_src, signal){
  const txt = await getText(API_SINA_HOT(), 18000, 'application/javascript, application/json, text/plain, */*', signal);
  const start = txt.indexOf('{'), end = txt.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('新浪热榜数据异常');
  const j = JSON.parse(txt.slice(start, end + 1));
  const items = (j.data || []).map(it => ({ title: it.title, hot: it.top_num, url: it.url })).filter(it => it.title && it.url);
  if (items.length) return items.slice(0, 30);
  throw new Error('新浪热榜数据异常');
}
async function loadNeteaseHot(_src, signal){
  const j = await getJSON(API_NETEASE, 18000, signal);
  const list = j?.data?.list;
  if (Array.isArray(list) && list.length){
    return list.map(it => ({ title: it.title, url: it.url })).filter(it => it.title && it.url).slice(0, 30);
  }
  throw new Error('网易新闻数据异常');
}
async function loadThePaperHot(_src, signal){
  const j = await getJSON(API_THEPAPER, 18000, signal);
  const list = j?.data?.hotNews;
  if (Array.isArray(list) && list.length){
    return list.map(it => ({
      title: it.name,
      url: it.link || `https://www.thepaper.cn/newsDetail_forward_${it.contId}`,
    })).filter(it => it.title && it.url).slice(0, 30);
  }
  throw new Error('澎湃新闻数据异常');
}
async function loadRSS(src, signal){
  const xml = await getText('https://cors.redoc.ly/' + src.feed, 18000, 'application/rss+xml, application/xml, text/xml, */*', signal);
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('RSS 解析失败');
  const items = [...doc.querySelectorAll('item, entry')].map(node => {
    const title = node.querySelector('title')?.textContent.replace(/\s+/g, ' ').trim() || '';
    let url = node.querySelector('link')?.textContent.trim() || '';
    if (!url){
      const linkEl = [...node.querySelectorAll('link')].find(l => !l.getAttribute('rel') || l.getAttribute('rel') === 'alternate') || node.querySelector('link');
      url = linkEl?.getAttribute('href') || '';
    }
    return { title, url };
  }).filter(it => it.title && it.url).slice(0, 30);
  if (items.length) return items;
  throw new Error('新闻 RSS 数据异常');
}
/* rss2json：把 RSS 转为跨域可读的 JSON，供拒绝 Redocly 代理的来源使用 */
async function loadRSS2JSON(src, signal){
  const j = await getJSON(API_RSS2JSON(src.feed), 18000, signal);
  if (j?.status !== 'ok' || !Array.isArray(j.items)) throw new Error('RSS2JSON 数据异常');
  const items = j.items.map(it => ({
    title: String(it.title ?? '').replace(/\s+/g, ' ').trim(),
    url: String(it.link ?? '').trim(),
  })).filter(it => it.title && it.url).slice(0, 30);
  if (items.length) return items;
  throw new Error('新闻 RSS 数据异常');
}
async function loadHN(_src, signal){
  const j = await getJSON(API_HN, 12000, signal);
  if (j && Array.isArray(j.hits) && j.hits.length){
    return j.hits.map(h => ({ title: h.title, hot: h.points, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}` }));
  }
  throw new Error('Hacker News 数据异常');
}
async function loadDevto(_src, signal){
  const j = await getJSON(API_DEVTO, 12000, signal);
  if (Array.isArray(j) && j.length){
    return j.map(a => ({ title: a.title, hot: a.positive_reactions_count, url: a.url || 'https://dev.to' + a.path }));
  }
  throw new Error('dev.to 数据异常');
}
/* Cinemeta 影视榜：从 metas 取 IMDb 条目并跳转 IMDb 作品页 */
async function loadCinemeta(_src, signal){
  const j = await getJSON(API_CINEMETA, 12000, signal);
  const metas = j?.metas;
  if (Array.isArray(metas) && metas.length){
    const items = metas.map(m => ({
      title: m?.name ?? '',
      url: m?.imdb_id ? `https://www.imdb.com/title/${encodeURIComponent(m.imdb_id)}/` : '',
    })).filter(it => it.title && it.url).slice(0, 30);
    if (items.length) return items;
  }
  throw new Error('IMDb 数据异常');
}
const LOADERS = {
  'sina-hot': loadSinaHot,
  netease: loadNeteaseHot,
  thepaper: loadThePaperHot,
  rss: loadRSS,
  rss2json: loadRSS2JSON,
  douban: loadDouban,
  x: loadX,
  appstore: loadAppStore,
  hn: loadHN,
  devto: loadDevto,
  cinemeta: loadCinemeta,
};
function validateSources(){
  const seen = new Set();
  SOURCES.forEach(src => {
    if (seen.has(src.id)) console.warn('[hotboard] 数据源 id 重复', src.id);
    seen.add(src.id);
    if (!src.cid && !src.api) console.warn('[hotboard] 数据源缺少 cid/api', src.id);
    if (src.api && !LOADERS[src.api]) console.warn('[hotboard] 未知 api', src.id, src.api);
    if ((src.api === 'rss' || src.api === 'rss2json') && !src.feed) console.warn('[hotboard] RSS 数据源缺少 feed', src.id);
    if (src.regions && !src.regions.some(r => r.id === src.region)) console.warn('[hotboard] 默认地区无效', src.id, src.region);
    if (!ICONS[src.id]) console.warn('[hotboard] 数据源缺少图标', src.id);
  });
}
validateSources();
async function loadSource(src, signal){
  const custom = LOADERS[src.api];
  if (custom) return custom(src, signal);
  const j = await getJSON(API_CODELIFE(src.cid), 12000, signal);
  if (!j || j.code !== 200 || !Array.isArray(j.data) || !j.data.length) throw new Error('主源数据异常');
  /* 区分“接口报错/空数组”与“返回了条目但结构不符合预期”，便于排查第三方改版 */
  const rows = j.data.filter(it => it && typeof it === 'object' && it.title != null && it.link != null);
  if (!rows.length) throw new Error('主源条目结构异常');
  return rows.map(it => ({ title: it.title, hot: src.nohot ? '' : it.hotValue, url: it.link }));
}
