<div align="center">

# 今日热榜 · HotBoard

**一个页面，看尽 46 个平台的热点。**

聚合微博、知乎、百度、B 站、X、GitHub、Hacker News、BBC、纽约时报、澎湃新闻等 46 个平台的公开热榜与新闻头条，按 5 大分类展示，已加载或失败的榜单每 5 分钟尝试自动刷新。纯静态、零后端、零构建，打开即用。

[![在线体验](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-yiktt.github.io%2Fhotboard-e8442e?style=flat-square)](https://yiktt.github.io/hotboard/)
![榜单平台](https://img.shields.io/badge/%E6%A6%9C%E5%8D%95%E5%B9%B3%E5%8F%B0-46-6e7681?style=flat-square)
![分类](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-5-6e7681?style=flat-square)
![构建](https://img.shields.io/badge/%E6%9E%84%E5%BB%BA-none-6e7681?style=flat-square)
![协议](https://img.shields.io/badge/license-MIT-2ea043?style=flat-square)

<p align="center">
  <a href="#user-content-demo">在线体验</a> ·
  <a href="#user-content-features">功能</a> ·
  <a href="#user-content-sources">数据源</a> ·
  <a href="#user-content-quickstart">快速开始</a> ·
  <a href="#user-content-config">自定义</a> ·
  <a href="#user-content-tech">技术说明</a> ·
  <a href="#user-content-limits">限制</a>
</p>

</div>

---

<a id="demo"></a>
## 在线体验

[**打开今日热榜 →**](https://yiktt.github.io/hotboard/)

无需登录、安装或构建。首屏优先加载视口附近的榜单，滚动、切换分类或搜索时按需补齐其余内容。

<a id="features"></a>
## 功能

### 浏览与发现

- **46 个榜单 · 5 大分类** — 综合热搜、科技开发、海外视野、新闻资讯、影音娱乐，页签一键筛选。
- **全局搜索** — 跨榜单匹配标题；按 <kbd>/</kbd> 聚焦、<kbd>Esc</kbd> 清空；默认直接显示前 10 条命中，更多结果可展开。
- **分类与列表折叠** — 点击分类标题收起整组；卡片默认展示 10 条，展开后保留列表状态和焦点。
- **地区切换** — X 趋势提供 63 个选项：全球 1 项及 62 个国家/地区；App Store 支持 34 个；切换后只刷新当前榜单。
- **官方入口** — 点击榜单名称可跳转到对应平台的官方热榜页。
- **滚动播报** — 顶部聚合已加载榜单的头条；桌面悬停、触屏轻触可暂停。

### 数据与刷新

- **按需加载** — 首屏附近优先，滚动、切换分类或搜索时补载；隐藏的分类不会被提前请求；最多 6 路并发。
- **刷新与缓存** — 每 5 分钟尝试自动刷新已加载或失败的榜单并显示倒计时；支持全量刷新和单卡刷新；会话缓存先展示、后台更新，失败时保留旧数据，仍在展示旧数据的榜单计入失败汇总。
- **失败可恢复** — 加载失败显示重试；搜索或浏览时多个来源失败会出现可关闭的提示条，可一键重试（关闭后在出现新的失败来源前不自动重弹）；离线与恢复联网时会显示提示，恢复联网后自动补刷失败或仍在展示旧数据的榜单；视口兜底和分类补载会跳过已失败来源，需通过卡片重试、失败提示或刷新按钮恢复。
- **数据标注** — Codelife 数据标注「第三方」和「抓取于」时间，避免把第三方快照误认为官方实时榜。

### 体验与可访问性

- **响应式布局** — 桌面、平板、手机适配；移动端主要触控目标 44px，悬浮按钮不压缩信息流。
- **主题与动效** — 跟随系统深浅色（未手动选择过主题时实时跟随系统切换），手动切换会记忆；支持 View Transition 交叉淡化，并尊重 `prefers-reduced-motion`（跑马灯停摆时可手动横向滚动）。
- **本地资源** — 字体和 46 个平台图标本地托管，不请求字体 CDN；图标失败时回退为品牌字符徽标。
- **可访问性** — 语义化标签、键盘焦点、ARIA 状态（分类折叠与展开按钮带 `aria-expanded`，刷新中带 `aria-busy`）；移动端搜索、分类页签、卡片刷新按钮、失败提示关闭按钮、榜单链接与跑马灯链接有至少 44px 的触控高度；批量状态提示使用礼貌播报，英语来源区域标注语言；原生对话框关闭后焦点回到触发处，跑马灯更新后也恢复焦点；隐藏的悬浮按钮与跑马灯视觉副本不进入 Tab 顺序。浏览器测试在 320px 与 390px 宽度检查触控目标。
- **站点状态** — 页脚显示站点运行时长与本次页面加载耗时。
- **纯静态** — 原生 HTML / CSS / JavaScript，无框架、无后端、无构建步骤。

> 数据来自各平台公开接口或公开页面，可能因接口调整、限流或平台自身原因出现延迟、缺漏或错误。

<a id="sources"></a>
## 数据源

### 收录榜单

| 分类 | 数量 | 平台 |
| :--- | :---: | :--- |
| 综合热搜 | 9 | 微博热搜、知乎热榜、百度热点、头条热榜、微信热文、什么值得买、百度贴吧、新浪热榜、网易新闻 |
| 科技开发 | 10 | GitHub 趋势、掘金、少数派、IT之家、36氪、CSDN、站酷、虎嗅、开源中国、人人都是产品经理 |
| 海外视野 | 11 | Product Hunt、App Store、Hacker News、dev.to、X（Twitter）趋势、BBC 新闻、纽约时报、卫报、半岛电视台、NPR、德国之声 |
| 新闻资讯 | 7 | 腾讯新闻·热问、新浪财经、第一财经、雪球、澎湃新闻、中国新闻网、华尔街见闻 |
| 影音娱乐 | 9 | 哔哩哔哩、抖音热点、豆瓣电影、虎扑步行街、微信读书、懂球帝、快手、猫眼电影、IMDb |
| **合计** | **46** | 按视口和交互按需加载，单榜失败不影响其它榜单 |

<details>
<summary>查看数据接口、代理与来源说明</summary>

### 数据接口

| 来源 | 用途 | 说明 |
| :--- | :--- | :--- |
| [Codelife 开放接口](https://api.codelife.cc) | 主源 | 提供绝大多数境内榜单，含热度值，CORS 开放；请求带时间戳绕过 CDN 缓存，数据仍可能滞后官方 |
| [豆瓣电影](https://movie.douban.com/chart) | 豆瓣源 | 经 [Redocly CORS 代理](https://cors.redoc.ly) 读取豆瓣官方「新片榜」，失败时回退到官方「热门」JSON 接口 |
| [HN Algolia API](https://hn.algolia.com) | 海外源 | Hacker News 首页榜单，热度取 points |
| [dev.to API](https://dev.to) | 海外源 | dev.to 近 7 天热门文章，热度取 reactions |
| [getdaytrends](https://getdaytrends.com) | X 源 | 经 Redocly 代理读取全球或所选国家/地区的 X 趋势页，条目跳转至 X 搜索结果 |
| [iTunes RSS](https://itunes.apple.com) | App Store 源 | 经 Redocly 代理读取所选国家/地区的免费 App 榜 Top 10 |
| [新浪热榜](https://news.sina.com.cn) | 综合源 | 经 Redocly 代理读取新浪每日热点榜，热度取 `top_num` |
| [网易新闻](https://news.163.com) | 综合源 | 经 Redocly 代理读取网易热点新闻榜 |
| [澎湃新闻](https://www.thepaper.cn) | 新闻源 | 经 Redocly 代理读取澎湃右侧栏热榜 |
| [中国新闻网 RSS](https://www.chinanews.com.cn) | 新闻源 | 经 Redocly 代理读取即时新闻 RSS |
| [rss2json](https://api.rss2json.com) | 卫报源 | 卫报拒绝 Redocly 代理（403），改用 rss2json 读取卫报 World RSS 并转为 JSON |
| [Cinemeta](https://v3-cinemeta.strem.io) | IMDb 源 | Codelife 的 IMDb 榜单已返回空数组，改用 Cinemeta 影视榜 JSON，条目跳转至 IMDb 作品页 |
| 海外媒体 RSS | 海外媒体源 | 经 Redocly 代理读取 BBC、纽约时报、半岛电视台、NPR、德国之声的官方 RSS（卫报改走 rss2json），按来源发布时间展示 |

### 数据说明

- 所有请求均由浏览器直接发起，项目没有服务端存储、转发或商业使用榜单内容；榜单仅在当前标签页会话缓存。上游平台和代理等外部服务会收到连接所需的 IP 地址及请求时间等信息，地区榜单请求也会透露所选地区；搜索文字仅在浏览器本地匹配，不会随请求发送。
- 豆瓣官方页面未开放 CORS，因此通过 Redocly 公共代理读取；豆瓣榜单展示评分，不展示热度值。
- X 趋势读取 getdaytrends 的全球或所选国家/地区趋势页，共 63 个选择项（全球及 62 个国家/地区），默认展示美国趋势；X 未提供浏览器可直接调用的官方趋势接口，因此不展示热度值。
- App Store 榜单读取 iTunes RSS 的分区免费榜，默认展示美国区，固定展示 Top 10，不展示热度值。
- BBC、纽约时报、半岛电视台、NPR、德国之声经 Redocly 代理、卫报经 rss2json 读取官方 RSS 展示最新报道，顺序由来源 feed 决定，并非平台全站热度排行。
- IMDb 榜单由 Cinemeta 影视榜 JSON 提供，展示影片名称并跳转至 IMDb 作品页，不展示热度值；该接口由第三方提供，可用性不由本站保证。
- Codelife 是第三方聚合，榜单快照和更新频率由服务方决定，可能滞后于平台官方榜；使用 Codelife 的卡片会在时间旁显示「第三方」标签，时间文案为「抓取于」，表示客户端抓取时间而非来源更新时间。
- 第三方接口与公共 CORS 代理可能限流、改版或短时不可用，属于外部依赖限制；重新加载通常可以恢复。

</details>

<a id="quickstart"></a>
## 快速开始

### 前置要求

现代 Chrome、Edge、Safari 或 Firefox；需要能访问数据源。站点本身不需要 Node.js、包管理器或构建服务。Node.js 20+ 用于静态检查、状态测试、字体构建和浏览器冒烟测试；Playwright 是仅开发依赖，不参与站点运行。

### 运行

```bash
git clone https://github.com/yiktt/hotboard.git
cd hotboard
python -m http.server 8080
```

浏览器打开 `http://localhost:8080/`，应看到「今日热榜」标题、搜索框和榜单卡片；首屏之外的卡片会在滚动时加载。也可以用 `npx serve .` 启动本地服务器。

### 部署

推送到 GitHub 后，在仓库 **Settings → Pages** 中选择 **Deploy from a branch**，分支选择 `main`，目录选择 `/ (root)`。页面无需构建，发布目录就是项目根目录。

也可直接部署到 Vercel、Netlify、Cloudflare Pages 等静态托管平台。

### 项目检查

```bash
node scripts/check.mjs
node --test tests/hotboard.test.mjs
npm run test:font
npm ci
npx playwright install chromium
npm run test:browser
```

> 前三项不需要安装依赖；运行浏览器冒烟测试前需先执行 `npm ci` 与 `npx playwright install chromium` 安装开发依赖。

检查 CSP 内联脚本哈希、样式指令收窄、所有 API 主机覆盖、字体文件与子集文本一致性、字体实际收录的字形、字体预载、`SHOW` 与折叠 CSS 一致性、榜单数量与唯一 id、分类、默认地区、图标映射、SVG 图标脚本扫描，以及 `hot-data.js`、`hot.js` 与全部维护脚本的语法。字体解析测试验证 WOFF2 签名、字形解析器及本地字体覆盖。状态测试不访问网络：用元素树测试桩在 Node 中按页面顺序运行 `hot-data.js` 和 `hot.js`，由测试逐个放行响应，覆盖地区切换抢占、加载队列、缓存、搜索折叠与分类范围、搜索中切地区过滤、联网补刷、焦点恢复、揭示兜底、错误来源重试边界及状态播报。Playwright 浏览器冒烟测试使用本地静态服务器和确定性 API 响应，在 Chromium 中检查缺少 `IntersectionObserver` 时的启动回退与卡片显现、存储拒绝时的主题回退与手动切换、搜索清除后的分类折叠、失败提示关闭状态、移动端标签与触控尺寸、回顶/到底按钮焦点、折叠分类后的浮钮状态和减少动态效果时的滚动。GitHub Actions 在 push / PR 时自动运行静态检查、状态测试、字体解析测试和浏览器冒烟测试。

<a id="structure"></a>
## 项目结构

```text
hotboard/
├── index.html   # 页面结构、CSP、主题预渲染脚本、免责声明弹窗
├── hot.css      # 主题变量、布局、卡片、弹窗与响应式样式
├── hot-data.js  # 榜单与地区配置、参数、请求、缓存与数据源适配
├── hot.js       # 渲染、加载队列、搜索、刷新与页面交互
├── icons/       # 46 个平台的官方图标（PNG / SVG / JPG / ICO）
├── fonts/       # 自托管字体子集、字符清单与 OFL 许可证
├── scripts/
│   ├── check.mjs      # 零依赖：CSP、字体、榜单配置、图标、SVG 脚本与语法检查
│   ├── font-coverage.mjs # 读取 WOFF2 的字形覆盖，供 check.mjs 校验字体
│   ├── build-fonts.mjs # 重新生成 ZCOOL 子集并下载 JetBrains Mono
│   └── font-text.mjs  # 从配置提取使用展示字体的文案字符
├── tests/
│   ├── hotboard.test.mjs # 零依赖状态测试：地区切换、加载队列、缓存与失败状态
│   ├── font-build.test.mjs # WOFF2 解析测试：签名检查与本地字形覆盖
│   └── browser-smoke.mjs # Chromium 冒烟测试：真实页面交互与响应式布局
├── package.json # Playwright 开发依赖与字体、浏览器测试命令
├── package-lock.json # 锁定测试依赖版本
├── LICENSE      # MIT License
├── .github/
│   └── workflows/check.yml # push / PR 自动运行静态、状态、字体与浏览器测试
├── .gitignore   # 忽略依赖、环境文件、日志和系统临时文件
└── README.md    # 项目说明
```

> `index.html` 通过相对路径引用 `hot.css`、`hot-data.js`、`hot.js`、`icons/` 与 `fonts/`，部署时请保持目录结构不变。两个经典脚本按 `hot-data.js` → `hot.js` 的顺序加载，不需要打包。

<a id="config"></a>
## 自定义配置

主要配置集中在 `hot-data.js` 顶部。

### 榜单

编辑 `SOURCES` 数组添加或调整榜单：

```js
{
  id: 'weibo',
  cat: 'hot',
  name: '微博热搜',
  char: '微',
  color: '#e6162d',
  sub: '随时随地发现新鲜事',
  cid: 'KqndgxeLl9',
  home: 'https://s.weibo.com/top/summary'
}
```

| 字段 | 必填 | 说明 |
| :--- | :---: | :--- |
| `id` | 是 | 唯一标识，同时对应 `ICONS` 中的图标键 |
| `cat` | 是 | 所属分类 ID，需在 `CATS` 中定义 |
| `name` | 是 | 榜单名称 |
| `char` | 是 | 图标加载失败时显示的字符徽标 |
| `color` | 是 | 品牌色，用于徽标边框、字符与阴影 |
| `sub` | 是 | 卡片副标题 |
| `cid` | 二选一 | Codelife 榜单 ID，走主源时填写 |
| `api` | 二选一 | 自定义数据源标识，当前支持 `hn`、`devto`、`douban`、`x`、`appstore`、`rss`、`sina-hot`、`netease`、`thepaper` |
| `feed` | 否 | `api: 'rss'` 时必填，媒体官方 RSS 地址 |
| `regions` | 否 | 可选地区列表；配置后卡片底部显示地区选择器，X 与 App Store 使用该字段 |
| `region` | 否 | 默认地区 ID，需存在于 `regions` 中 |
| `nohot` | 否 | 为 `true` 时不展示热度值 |
| `home` | 是 | 平台官方热榜地址，点击卡片标题时跳转 |
| `lang` | 否 | 明确语言的来源标题语言，如英文来源使用 `en`；不为多语言趋势强行标注 |

每个榜单需要提供 `cid` 或 `api` 之一。新增自定义数据源时，还需在 `hot-data.js` 的 `LOADERS` 中登记对应加载函数。

### 图标、分类与刷新

将图标放入 `icons/` 并在 `ICONS` 映射中登记；图标加载失败会自动回退为字符徽标。

```js
const ICONS = {
  weibo: 'weibo.svg',
  // ...
};
```

- **分类**：在 `CATS` 中追加 `{ id, name, en }`，页签、分类标题和数量会自动生成。
- **自动刷新**：修改 `REFRESH_MS`，默认 `5 * 60 * 1000`，同时作为会话缓存的刷新阈值。
- **默认展示条数**：修改 `SHOW`，默认 `10`；同时作为 X 趋势与 App Store 的抓取条数。
- **地区列表**：X 趋势维护在 `X_REGIONS`，App Store 维护在 `APP_REGIONS`。
- **接口地址**：`API_CODELIFE`、`API_HN`、`API_DEVTO`、`API_DOUBAN`、`API_X`、`API_ITUNES`、`API_SINA_HOT`、`API_NETEASE`、`API_THEPAPER` 等常量集中在 `hot-data.js` 中。

<a id="interactions"></a>
## 交互细节

<details>
<summary>查看搜索、列表、分类、刷新与地区切换的完整规则</summary>

- **搜索**：初始搜索范围为全部分类；输入会补载当前搜索范围内未加载的榜单、补全已加载卡片的条目并过滤不匹配项。选择分类页签后，后续补载范围和状态汇总仅限该分类，并提示当前搜索范围。搜索时补全范围内榜单的列表 DOM，默认展示前 10 条命中；超过 10 条命中可展开。无命中的卡片和分类会隐藏。输入带 120ms 防抖，结果更新按帧合并，加载期间显示「搜索中」。输入法组词期间不触发过滤，组词结束后再搜索。
- **搜索与列表折叠**：折叠卡片在搜索状态下最多展示前 10 条命中，按钮显示「展开全部（匹配 N 条）」；展开后展示该卡片的全部命中。清除搜索后，标题命中状态和分类折叠状态恢复，未主动展开的卡片回收额外 DOM。
- **展开列表**：普通卡片初始只生成前 10 条 DOM，内容超过 10 条时显示「展开全部（共 N 条）」，展开时补全并切换为「收起榜单」；收起时立即回收额外 DOM。刷新会保留展开状态和列表焦点。
- **收起分类**：点击分类大标题可收起或展开该分类的整组榜单；收起后标题仍保留，箭头旋转指示状态，展开时补载该分类；选中分类页签也会展开该分类并同步 ARIA 状态。
- **切换地区**：X 趋势与 App Store 卡片底部有地区选择器，切换后旧地区内容立即下架（新地区有缓存则先展示，否则显示骨架屏），旧地区请求同时作废；键盘方向键连续切换会去抖，只刷新最终选择的地区，缓存始终按 `id + region` 隔离。卡片副标题同步更新，App Store 官方入口随地区切换；搜索中切换地区会立即按当前关键词重新过滤。
- **刷新**：顶部刷新按钮加载并刷新全部榜单；每张卡片右上角按钮仅刷新当前榜单，并沿用该卡片当前选择的地区；自动刷新只处理已加载或失败的榜单，刷新使用并发队列且不会重复启动，失败时如有缓存则继续展示缓存数据。恢复联网时若搜索或弹窗尚未结束，保留补刷意图，待交互结束后立即补刷；有在途刷新则待该轮完成后再处理仍失败的榜单。
- **主题与免责声明**：右上角按钮切换深浅主题；页脚按钮打开原生对话框，支持 Esc、点击遮罩、关闭按钮和「我知道了」关闭。

</details>

<a id="tech"></a>
## 技术说明

- **技术栈**：HTML5 / CSS3 / JavaScript（ES2020+），无第三方运行时依赖；Playwright 仅作为浏览器测试的开发依赖。
- **数据请求**：`fetch` + `AbortController` 超时控制，新的地区切换会取消旧请求，键盘方向键连续切换地区会自动去抖合并为一次请求；首屏附近的卡片在视口加载，滚动、分类、搜索或手动刷新时补载；隐藏分类卡片不会被提前请求，最多 6 路并发。
- **缓存与渲染**：按 `id + region` 使用 `sessionStorage` 缓存；先渲染缓存再后台刷新。列表默认只生成前 10 条 DOM，展开或搜索时补全，收起或清空搜索后回收仍折叠列表的额外条目。卡片使用 `content-visibility: auto` 跳过视口外渲染。渲染队列每帧只写入一张榜单；在 `requestAnimationFrame` 不可用的环境（窗口被遮挡、部分内嵌 WebView）由看门狗定时器接管出队，避免页面停留骨架屏。卡片滚动显现与加载队列都带有视口兜底，避免 `IntersectionObserver` 延迟或不再回调时停留透明。
- **安全策略**：`index.html` 通过 meta CSP 限制脚本、样式、字体与 fetch 目标；字体仅允许本站；元素级内联样式被禁止，`style` 属性经 `style-src-attr` 单独放行；并设置 `strict-origin-when-cross-origin`。远程文本统一 HTML 转义，外部链接仅允许 http/https，并拒绝带用户名或密码的 URL；热度值仅接受字符串与数字（异常形状不展示，超长截断），所有 SVG 图标经 CI 扫描确保不含脚本。已知支持 HTTPS 的来源（什么值得买、百度贴吧）返回的 `http://` 链接会升级为 `https://`，其余保持原样。GitHub Pages 无法配置响应头，页面改用脚本检测：被其他站点嵌入时隐藏全部内容并提示直接访问，同源嵌入不受影响；部署到支持自定义响应头的平台时，建议同时配置 `Content-Security-Policy: frame-ancestors 'self'`。
- **主题系统**：CSS 自定义属性 + `data-theme`，内联脚本在样式加载前确定主题；支持 View Transition 交叉淡化，不支持时降级为瞬时切换。
- **分类与地区**：分类标题按钮使用 `aria-expanded` / `aria-controls`；分类筛选使用 `role="group"` + `aria-pressed`；地区选择器会同步卡片副标题和官方入口。
- **本地字体**：ZCOOL QingKe HuangYou 与 JetBrains Mono 均为本地自托管。ZCOOL 仅包含当前展示文案所需的字符子集（约 41KB），JetBrains Mono 使用 latin 400/700（各约 21KB）；新增展示文案后运行 `node scripts/build-fonts.mjs`。该脚本在全部字体下载并校验通过后才统一写入，失败时保留原有字体；`check.mjs` 会读取 WOFF2 的字形表，确认字体实际收录了展示文案所需的字符（`·` 因字体本身不含而由系统字体回退）。
- **可访问性**：语义化标签、键盘焦点样式、移动端主要触控目标 44px，加载结果合并为礼貌状态公告、明确英文来源的标题带语言标注、跑马灯重建后保持来源焦点，并在 `prefers-reduced-motion` 下关闭动效和平滑滚动。

**浏览器兼容性**：建议使用较新的 Chrome、Edge、Safari 或 Firefox。页面使用了 `color-mix()`、`content-visibility`、`:has()`、View Transitions、`dvh`、`backdrop-filter`、`@starting-style`、`inert` 等现代特性，旧版浏览器可能缺少部分视觉效果。没有 `IntersectionObserver` 时，页面仍会启动，并通过首屏和滚动回退加载榜单。

<a id="limits"></a>
## 已知限制

- 主题切换的交叉淡化动画依赖 View Transitions API；不支持的浏览器会直接切换颜色。
- 搜索为客户端过滤，只覆盖已加载的榜单标题；进入搜索会补载未加载榜单，结果会随加载逐步出现。搜索会跳过处于错误状态的榜单，可在错误卡片内手动重试或通过刷新全部恢复。
- 展示字体使用按当前静态文案生成的字符子集；新增平台名称、分类名或展示文案后需运行 `node scripts/build-fonts.mjs`，否则新字符会回退到系统字体。
- 首屏只加载视口附近的卡片，其余卡片在滚动、切换分类、展开分类、搜索或手动全部刷新时加载；顶部滚动条只包含已加载榜单的头条。
- 自动刷新只处理已加载或失败的榜单；未加载卡片会在首次进入视口时获取最新数据。
- 视口外卡片的高度由 `contain-intrinsic-size` 估值，首次滚动到尚未渲染的区域时可能出现轻微的高度校正。
- 榜单更新依赖第三方接口，无法保证实时性或长期可用性。Codelife 是第三方聚合，实测其微博热榜快照可能滞后官方；微博官方接口需要特殊请求头和 CORS 代理，纯静态页面无法直接接入。
- 会话缓存仅在当前标签页有效；数据超过 5 分钟后会在后台刷新，刷新失败时保留旧数据并标注时间，恢复联网后自动补刷。
- GitHub Pages 会缓存 CSS / JS；更新静态资源后请同步修改 `index.html` 中的 `?v=` 版本参数。
- 豆瓣、X 趋势、App Store、海外媒体 RSS、新浪热榜、澎湃新闻与中国新闻网依赖公共 CORS 代理；代理或上游不可用时，对应卡片会显示加载失败。
- X 趋势来自 getdaytrends 的全球及国家/地区页面，不展示热度值；getdaytrends 未收录中国大陆等部分地区。
- App Store 榜单来自 Apple iTunes RSS，地区名称与条目内容由 Apple 返回。
- 海外媒体卡片来自各媒体官方 RSS，内容多为英文，更新频率与排序由来源决定。
- 站点运行时长基于固定起始时间计算，不代表服务器监控数据。

## 反馈

欢迎通过 [GitHub Issue](https://github.com/yiktt/hotboard/issues) 反馈问题或建议；提交前请附上复现步骤、浏览器信息和必要的截图。

## 免责声明

本项目为**非商业性的个人学习与技术交流项目**。榜单数据来自各平台公开接口或公开页面，仅作聚合与展示，不设榜单数据库，也不将原始内容用于商业用途。

榜单排序、热度值及内容均由来源平台提供，可能因接口调整、网络波动或平台自身原因出现延迟、缺漏或错误，请以各平台官方发布为准。本站不对数据的完整性、准确性和及时性作出保证，榜单内容也不代表本站观点。

页面中出现的平台名称、商标、标识及相关内容的版权均归各自权利人所有，本站与各平台无隶属或合作关系。如果权利人认为本站展示方式侵犯其合法权益，请通过[项目仓库 Issue](https://github.com/yiktt/hotboard/issues) 联系维护者，核实后将及时删除相关内容或停止展示。

在法律允许的范围内，本站不对因使用或依赖本页面信息而产生的任何直接或间接损失承担责任。页面中的外部链接指向第三方网站，其内容、服务与安全性由该网站负责。

## 许可证

本项目基于 [MIT License](https://opensource.org/licenses/MIT) 开源。
