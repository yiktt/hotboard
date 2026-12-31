import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFontText } from './font-text.mjs';
import { fontGlyph } from './font-coverage.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const pageScripts = ['hot-data.js', 'hot.js'];
const js = pageScripts.map(file => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n')).join('\n');
const failures = [];
const ok = [];

const check = (label, condition, detail = '') => {
  if (condition) ok.push(label);
  else failures.push(detail || label);
};

const cspMeta = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
check('存在 CSP meta', !!cspMeta);
const csp = cspMeta?.[1] || '';
const cspHash = csp.match(/script-src[^;]*'sha256-([^']+)'/)?.[1] || '';
const inlineScript = html.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/i)?.[1] || '';
const inlineHash = createHash('sha256').update(inlineScript.replace(/\r\n/g, '\n'), 'utf8').digest('base64');
check('CSP 内联脚本哈希与主题脚本一致', cspHash === inlineHash, `CSP hash ${cspHash || '(missing)'} 与脚本 hash ${inlineHash} 不一致`);
check('CSP 包含 Referrer-Policy', /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"/i.test(html));
const apiHosts = new Set();
for (const apiBlock of js.matchAll(/const API_[A-Z_]+[\s\S]*?(?=\nconst |\n\/\*|\nfunction |\nasync function |$)/g)) {
  for (const url of apiBlock[0].matchAll(/https:\/\/[^'"`\s]+/g)) {
    try { apiHosts.add(new URL(url[0]).host); } catch {}
  }
}
const missingHosts = [...apiHosts].filter(host => !csp.includes('https://' + host));
check('CSP connect-src 覆盖所有 API 主机', missingHosts.length === 0, `缺少 ${missingHosts.join(', ')}`);
check('CSP 字体仅允许本站', /font-src\s+'self'(?:;|$)/.test(csp));
/* style-src 收窄到属性级：元素级禁止内联，style 属性经 style-src-attr 放行 */
check('CSP style-src 收窄至属性级', /style-src-attr\s+'unsafe-inline'/.test(csp) && !/style-src\s+[^;]*'unsafe-inline'/.test(csp));

const fontFiles = ['fonts/zcool-ui.woff2', 'fonts/jetbrains-mono-400.woff2', 'fonts/jetbrains-mono-700.woff2'];
check('字体文件存在且非空', fontFiles.every(file => {
  const path = join(root, file);
  return existsSync(path) && statSync(path).size > 1024;
}));
const fontTextPath = join(root, 'fonts/zcool-ui.txt');
const fontText = existsSync(fontTextPath) ? readFileSync(fontTextPath, 'utf8').replace(/\r?\n$/, '') : '';
check('字体子集与展示文案一致', fontText === collectFontText(root).text, '运行 node scripts/build-fonts.mjs');
const css = readFileSync(join(root, 'hot.css'), 'utf8');
const lightTheme = css.match(/:root\s*\{([^}]+)\}/)?.[1] || '';
const darkTheme = css.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1] || '';
const cssVariable = (block, name) => block.match(new RegExp('--' + name + ':\\s*([^;]+)'))?.[1].trim() || '';
function cssColor(value){
  const hex = value.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return { rgb:[0,2,4].map(i => parseInt(hex.slice(i, i + 2), 16)), alpha:1 };
  const rgba = value.match(/^rgba?\(([^)]+)\)$/i)?.[1].split(',').map(part => Number(part.trim()));
  return rgba?.length >= 3 ? { rgb:rgba.slice(0, 3), alpha:rgba[3] ?? 1 } : null;
}
function blend(foreground, background){
  return foreground.rgb.map((channel, i) => channel * foreground.alpha + background[i] * (1 - foreground.alpha));
}
function luminance(rgb){
  const linear = rgb.map(value => {
    const channel = value / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}
function contrast(first, second){
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}
const faceUrls = [...css.matchAll(/url\('(fonts\/[^']+)'\)/g)].map(m => m[1]);
check('@font-face 指向存在的字体', faceUrls.length === 3 && faceUrls.every(file => existsSync(join(root, file))), faceUrls.join(','));
const fontPreloads = [...html.matchAll(/<link\s+rel="preload"\s+as="font"[^>]*href="([^"]+)"/g)].map(m => m[1]);
check('字体预载文件存在', fontPreloads.length > 0 && fontPreloads.every(file => existsSync(join(root, file))), fontPreloads.join(','));
/* 字体文件实际收录的字形：防止字符清单已更新而字体仍是旧文件，或下载到不完整的字体 */
const FONT_FALLBACK = new Set(['·']); /* ZCOOL 字体本身不含该字形，由系统字体回退 */
try {
  const display = fontGlyph(join(root, 'fonts/zcool-ui.woff2'));
  const missing = [...fontText].filter(ch => !display(ch.codePointAt(0)) && !FONT_FALLBACK.has(ch));
  check('展示字体覆盖展示文案字符', missing.length === 0, `zcool-ui.woff2 缺少字符：${missing.join('')}（运行 node scripts/build-fonts.mjs）`);
  const ascii = Array.from({ length: 95 }, (_, i) => 32 + i);
  const missingMono = [400, 700].flatMap(weight => {
    const mono = fontGlyph(join(root, `fonts/jetbrains-mono-${weight}.woff2`));
    return ascii.filter(cp => !mono(cp)).map(cp => `${weight}:U+${cp.toString(16).toUpperCase()}`);
  });
  check('等宽字体覆盖 ASCII 字符', missingMono.length === 0, `缺少：${missingMono.join(' ')}`);
} catch (error) {
  check('字体文件字形可解析', false, `无法解析字体文件：${error.message}`);
}
const show = Number(js.match(/const SHOW = (\d+)/)?.[1]);
check('SHOW 与折叠 CSS 一致', show > 0 && new RegExp('nth-child\\(n\\+' + (show + 1) + '\\)').test(css));

const catsBlock = js.match(/const CATS = \[([\s\S]*?)\n\];/)?.[1] || '';
const catIds = [...catsBlock.matchAll(/id:'([^']+)'/g)].map(m => m[1]);
check('分类数量为 5', catIds.length === 5, `分类数量 ${catIds.length}`);

const sourcesBlock = js.match(/const SOURCES = \[([\s\S]*?)\n\];/)?.[1] || '';
const sources = [...sourcesBlock.matchAll(/\{\s*id:'([^']+)'([^\n]*)\}/g)].map(m => ({
  id: m[1],
  body: m[2],
  cat: m[2].match(/cat:'([^']+)'/)?.[1] || '',
  cid: m[2].match(/cid:'([^']+)'/)?.[1] || '',
  api: m[2].match(/api:'([^']+)'/)?.[1] || '',
  feed: m[2].match(/feed:'([^']+)'/)?.[1] || '',
  regions: m[2].match(/regions:(X_REGIONS|APP_REGIONS)/)?.[1] || '',
  region: m[2].match(/region:'([^']+)'/)?.[1] || '',
}));
try{
  const colorToken = (theme, name) => cssColor(cssVariable(theme, name));
  const lightBg = colorToken(lightTheme, 'bg').rgb;
  const lightCard = colorToken(lightTheme, 'card').rgb;
  const lightAccent = colorToken(lightTheme, 'accent').rgb;
  const lightAccentInk = colorToken(lightTheme, 'accent-ink').rgb;
  const lightAccentSoft = colorToken(lightTheme, 'accent-soft');
  const lightAccent2 = colorToken(lightTheme, 'accent2').rgb;
  const lightAccent2Ink = colorToken(lightTheme, 'accent2-ink').rgb;
  const darkBg = colorToken(darkTheme, 'bg').rgb;
  const darkCard = colorToken(darkTheme, 'card').rgb;
  const darkAccent = colorToken(darkTheme, 'accent').rgb;
  const darkAccentInk = colorToken(darkTheme, 'accent-ink').rgb;
  const darkAccentSoft = colorToken(darkTheme, 'accent-soft');
  const darkAccent2 = colorToken(darkTheme, 'accent2').rgb;
  const darkAccent2Ink = colorToken(darkTheme, 'accent2-ink').rgb;
  const white = cssColor('#ffffff').rgb;
  const lightInk = colorToken(lightTheme, 'ink').rgb;
  const darkInk = colorToken(darkTheme, 'ink').rgb;
  const textPairs = [
    [lightAccent, lightBg], [lightAccent, lightCard],
    [lightAccent, blend(lightAccentSoft, lightBg)], [lightAccent, blend(lightAccentSoft, lightCard)],
    [darkAccent, darkBg], [darkAccent, darkCard],
    [darkAccent, blend(darkAccentSoft, darkBg)], [darkAccent, blend(darkAccentSoft, darkCard)],
    [lightAccentInk, lightAccent], [darkAccentInk, darkAccent],
    [lightAccent2Ink, lightBg], [lightAccent2Ink, lightCard],
    [darkAccent2Ink, darkBg], [darkAccent2Ink, darkCard],
    ...['r1','r2','r3'].map(name => [white, colorToken(lightTheme, name).rgb]),
  ];
  check('主题文字与填充控件对比度至少 4.5:1', textPairs.every(([fg,bg]) => contrast(fg,bg) >= 4.5));
  const iconPairs = [[lightAccent2,lightBg],[lightAccent2,lightCard],[darkAccent2,darkBg],[darkAccent2,darkCard]];
  check('强调图标对比度至少 3:1', iconPairs.every(([fg,bg]) => contrast(fg,bg) >= 3));
  const brandColors = sources.map(src => cssColor(src.body.match(/color:'(#[0-9a-f]{6})'/i)?.[1] || '').rgb);
  const fallbackPairs = brandColors.flatMap(color => [
    [lightInk, color.map((value,i) => value * .14 + lightCard[i] * .86)],
    [darkInk, color.map((value,i) => value * .14 + darkCard[i] * .86)],
  ]);
  check('平台字符回退在品牌底色上对比度至少 4.5:1', fallbackPairs.every(([fg,bg]) => contrast(fg,bg) >= 4.5));
}catch(error){
  check('主题对比度颜色可解析', false, error.message);
}
check('榜单数量为 46', sources.length === 46, `榜单数量 ${sources.length}`);
check('榜单 id 唯一', new Set(sources.map(s => s.id)).size === sources.length);
check('所有分类都在 CATS 中', sources.every(s => catIds.includes(s.cat)), sources.filter(s => !catIds.includes(s.cat)).map(s => s.id).join(','));

const allowedApis = new Set(['sina-hot', 'netease', 'thepaper', 'rss', 'rss2json', 'douban', 'x', 'appstore', 'hn', 'devto', 'cinemeta']);
const badSources = sources.filter(s => {
  if (!s.cid && !s.api) return true;
  if (s.api && !allowedApis.has(s.api)) return true;
  if ((s.api === 'rss' || s.api === 'rss2json') && !s.feed) return true;
  if (s.regions && !s.region) return true;
  return false;
});
check('榜单数据源配置完整', badSources.length === 0, badSources.map(s => s.id).join(','));

const regionIds = block => [...(js.match(new RegExp(`const ${block} = \\[([\\s\\S]*?)\\n\\];`))?.[1] || '').matchAll(/id:'([^']+)'/g)].map(m => m[1]);
const regionSets = { X_REGIONS: regionIds('X_REGIONS'), APP_REGIONS: regionIds('APP_REGIONS') };
const badRegions = sources.filter(s => s.regions && !regionSets[s.regions].includes(s.region));
check('默认地区存在于地区列表', badRegions.length === 0, badRegions.map(s => s.id).join(','));

const iconsBlock = js.match(/const ICONS = \{([\s\S]*?)\n\};/)?.[1] || '';
const icons = new Map([...iconsBlock.matchAll(/([a-z0-9]+)\s*:\s*'([^']+)'/gi)].map(m => [m[1], m[2]]));
check('榜单图标映射数量一致', icons.size === sources.length, `图标 ${icons.size} / 榜单 ${sources.length}`);
const missingIcons = sources.filter(s => !icons.has(s.id));
check('每个榜单都有图标映射', missingIcons.length === 0, missingIcons.map(s => s.id).join(','));
const missingFiles = sources.filter(s => icons.get(s.id) && !existsSync(join(root, 'icons', icons.get(s.id))));
check('图标文件都存在', missingFiles.length === 0, missingFiles.map(s => `${s.id}:${icons.get(s.id)}`).join(','));
/* SVG 图标以内联文档上下文之外的方式加载（img），但仍防御性扫描脚本与事件属性 */
const badSvg = readdirSync(join(root, 'icons'))
  .filter(file => file.endsWith('.svg'))
  .filter(file => /<script[\s>]|onload\s*=|onerror\s*=|foreignObject/i.test(readFileSync(join(root, 'icons', file), 'utf8')));
check('SVG 图标不含脚本', badSvg.length === 0, badSvg.join(','));
check('静态资源带版本参数且脚本顺序正确', /href="hot\.css\?v=[^"]+"/.test(html) && /<script src="hot-data\.js\?v=[^"]+"><\/script>\s*<script src="hot\.js\?v=[^"]+"><\/script>/.test(html));
check('跑马灯副本不可聚焦', /aria-hidden="true" inert>/.test(js));
check('隐藏的悬浮按钮不在 Tab 顺序', ['f-top', 'f-bottom'].every(id => new RegExp(`id="${id}"[^>]*tabindex="-1"`).test(html)) && /fTop\.tabIndex = showTop \? 0 : -1/.test(js) && /fBot\.tabIndex = showBot \? 0 : -1/.test(js));
check('被其他站点嵌入时隐藏页面内容', /html\[data-framed\] body > \*:not\(\.frame-note\)\{display:none !important\}/.test(css) && /class="frame-note"/.test(html) && /dataset\.framed = ''/.test(js));

/* 语法检查：页面脚本 + 全部维护脚本与测试 */
const scriptFiles = ['scripts', 'tests'].flatMap(dir => existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter(file => file.endsWith('.mjs')).map(file => `${dir}/${file}`) : []);
const syntaxErrors = [...pageScripts, ...scriptFiles].filter(file => {
  try{
    execFileSync(process.execPath, ['--check', join(root, file)], { stdio: 'pipe' });
    return false;
  }catch(error){
    process.stderr.write(`${file}: ${String(error.stderr || error.message).trim().split('\n')[0]}\n`);
    return true;
  }
});
check('页面脚本语法通过', pageScripts.every(file => !syntaxErrors.includes(file)));
check('维护脚本与测试语法通过', syntaxErrors.every(file => pageScripts.includes(file)), syntaxErrors.filter(file => !pageScripts.includes(file)).join(','));

for (const line of ok) console.log(`PASS ${line}`);
for (const line of failures) console.error(`FAIL ${line}`);
console.log(`check: ${ok.length} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
