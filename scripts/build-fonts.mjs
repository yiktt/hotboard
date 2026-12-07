import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFontText } from './font-text.mjs';
import { fontGlyphBuffer } from './font-coverage.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fontsDir = join(root, 'fonts');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const FONTSOURCE = '5.3.0';
const FONT_FALLBACK = new Set(['·']); /* ZCOOL 字体本身不含该字形，由系统字体回退 */

async function download(url, label){
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${label} HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) throw new Error(`${label} 响应过小（${buf.length} 字节）`);
  return buf;
}

function removeFile(file){
  try { unlinkSync(file); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

/* 先将全部新文件写到目标目录旁的临时文件，再备份原文件并提交；提交失败时恢复原集合。 */
function writeFilesTransaction(files){
  mkdirSync(fontsDir, { recursive: true });
  const transactionId = `${process.pid}-${randomUUID()}`;
  const entries = files.map(([name, data]) => ({
    target: join(fontsDir, name),
    temporary: join(fontsDir, `.${name}.${transactionId}.tmp`),
    backup: join(fontsDir, `.${name}.${transactionId}.bak`),
    data,
    hadOriginal: false,
    committed: false,
  }));
  let commitComplete = false;
  let failure = null;

  try {
    for (const entry of entries) writeFileSync(entry.temporary, entry.data, { flag: 'wx' });
    for (const entry of entries){
      if (!existsSync(entry.target)) continue;
      renameSync(entry.target, entry.backup);
      entry.hadOriginal = true;
    }
    for (const entry of entries){
      renameSync(entry.temporary, entry.target);
      entry.committed = true;
    }
    commitComplete = true;
  } catch (error) {
    failure = error;
    for (const entry of [...entries].reverse()){
      if (!entry.committed) continue;
      try {
        removeFile(entry.target);
        entry.committed = false;
      }catch (rollbackError){
        (failure.rollbackErrors ??= []).push(rollbackError);
      }
    }
    for (const entry of [...entries].reverse()){
      if (!entry.hadOriginal) continue;
      try {
        renameSync(entry.backup, entry.target);
        entry.hadOriginal = false;
      }catch (rollbackError){
        (failure.rollbackErrors ??= []).push(rollbackError);
      }
    }
  } finally {
    for (const entry of entries){
      try { removeFile(entry.temporary); }
      catch (cleanupError){
        if (!failure) failure = cleanupError;
        else (failure.cleanupErrors ??= []).push(cleanupError);
      }
      if (!commitComplete && entry.hadOriginal) continue;
      try { removeFile(entry.backup); }
      catch (cleanupError){
        if (!failure) failure = cleanupError;
        else (failure.cleanupErrors ??= []).push(cleanupError);
      }
    }
  }
  if (failure) throw failure;
}

const { text } = collectFontText(root);
const requiredDisplayChars = [...new Set(text)].filter(ch => !FONT_FALLBACK.has(ch));
const ascii = Array.from({ length: 95 }, (_, i) => 32 + i);

const cssUrl = 'https://fonts.googleapis.com/css2?family=ZCOOL+QingKe+HuangYou&text=' + encodeURIComponent(text) + '&display=swap';
const css = (await download(cssUrl, 'ZCOOL CSS')).toString('utf8');
const fontUrl = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/)?.[1];
if (!fontUrl) throw new Error('ZCOOL CSS 中未找到 woff2 地址');
const ranges = [...css.matchAll(/unicode-range:\s*([^;]+);/g)].map(m => m[1]).join(',');
if (ranges){
  const covered = cp => ranges.split(',').some(part => {
    const [a, b] = part.trim().replace(/^U\+/i, '').split('-').map(x => parseInt(x, 16));
    return cp === a || (b !== undefined && cp >= a && cp <= b);
  });
  const missing = requiredDisplayChars.filter(ch => !covered(ch.codePointAt(0)));
  if (missing.length) throw new Error('字体子集缺少字符：' + missing.join(''));
}

const zcool = await download(fontUrl, 'ZCOOL woff2');
const jetbrains = [];
for (const weight of [400, 700]){
  const url = `https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@${FONTSOURCE}/files/jetbrains-mono-latin-${weight}-normal.woff2`;
  const buf = await download(url, `JetBrains Mono ${weight}`);
  jetbrains.push({ weight, buf });
}

const displayGlyph = fontGlyphBuffer(zcool);
const missingDisplay = requiredDisplayChars.filter(ch => !displayGlyph(ch.codePointAt(0)));
if (missingDisplay.length) throw new Error('ZCOOL woff2 缺少字符：' + missingDisplay.join(''));
for (const { weight, buf } of jetbrains){
  const monoGlyph = fontGlyphBuffer(buf);
  const missingAscii = ascii.filter(cp => !monoGlyph(cp));
  if (missingAscii.length) throw new Error(`JetBrains Mono ${weight} 缺少 ASCII 字符：${missingAscii.map(cp => String.fromCodePoint(cp)).join('')}`);
}

const files = [
  ['zcool-ui.txt', text + '\n'],
  ['zcool-ui.woff2', zcool],
  ...jetbrains.map(({ weight, buf }) => [`jetbrains-mono-${weight}.woff2`, buf]),
];
writeFilesTransaction(files);

for (const { weight, buf } of jetbrains) console.log(`JetBrains Mono ${weight}: ${buf.length} bytes`);
console.log(`ZCOOL 子集: ${[...text].length} 字符，${zcool.length} 字节`);
console.log(`字体文本: ${join(fontsDir, 'zcool-ui.txt')}`);
