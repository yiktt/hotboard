import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

/* WOFF2 表目录中的已知标签（按索引），前 13 项足以识别本模块关心的表 */
const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep'];

/* 零依赖读取 WOFF2 的 cmap，返回「码位 → 字形编号」函数；0 表示该字体不含此字。 */
export function fontGlyphBuffer(input){
  if (!Buffer.isBuffer(input) && !(input instanceof Uint8Array)) throw new TypeError('字体数据必须是 Buffer 或 Uint8Array');
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (buf.length < 48 || buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('不是 WOFF2 文件');
  if (buf.readUInt32BE(8) !== buf.length) throw new Error('WOFF2 文件长度不一致');

  const numTables = buf.readUInt16BE(12);
  const compressedSize = buf.readUInt32BE(20);
  if (!numTables || !compressedSize) throw new Error('WOFF2 表目录或压缩数据为空');
  let pos = 48;
  const base128 = () => {
    let value = 0;
    for (let i = 0; i < 5; i++){
      const byte = buf[pos++];
      if (byte === undefined) throw new Error('表目录越界');
      if (i === 0 && byte === 0x80) throw new Error('UIntBase128 编码无效');
      value = value * 128 + (byte & 0x7f);
      if (value > 0xffffffff) throw new Error('UIntBase128 溢出');
      if (!(byte & 0x80)) return value;
    }
    throw new Error('UIntBase128 过长');
  };
  /* transformLength 仅在 glyf / loca 被变换（变换版本位为 0）时出现 */
  const tables = Array.from({ length: numTables }, () => {
    const flags = buf[pos++];
    if (flags === undefined) throw new Error('表目录越界');
    const index = flags & 0x3f;
    if (index === 63 && pos + 4 > buf.length) throw new Error('表目录越界');
    const tag = index === 63 ? buf.toString('latin1', pos, pos + 4) : KNOWN_TAGS[index];
    if (index === 63) pos += 4;
    const origLength = base128();
    const transformed = ((flags >> 6) & 0x3) === 0 && (tag === 'glyf' || tag === 'loca');
    return { tag, length: transformed ? base128() : origLength };
  });
  if (pos + compressedSize > buf.length) throw new Error('WOFF2 压缩数据越界');

  /* 各表数据在解压流中依次紧邻排列；总长必须与目录一致，否则说明目录解析有误 */
  const stream = brotliDecompressSync(buf.subarray(pos, pos + compressedSize));
  let offset = 0, cmap = null;
  for (const table of tables){
    if (table.tag === 'cmap') cmap = stream.subarray(offset, offset + table.length);
    offset += table.length;
  }
  if (!cmap || offset !== stream.length) throw new Error('字体表数据与目录不一致');
  if (cmap.length < 4 || cmap.readUInt16BE(0) !== 0) throw new Error('cmap 版本不支持');

  /* 只取 Unicode 平台（0）与 Windows 的 BMP / 全 Unicode 编码（3:1、3:10） */
  const subtables = Array.from({ length: cmap.readUInt16BE(2) }, (_, i) => ({
    platform: cmap.readUInt16BE(4 + i * 8),
    encoding: cmap.readUInt16BE(6 + i * 8),
    at: cmap.readUInt32BE(8 + i * 8),
  })).filter(s => s.platform === 0 || (s.platform === 3 && (s.encoding === 1 || s.encoding === 10)))
    .map(s => ({ ...s, format: cmap.readUInt16BE(s.at) }));

  return cp => {
    for (const { format, at } of subtables){
      if (format === 12){
        const groups = cmap.readUInt32BE(at + 12);
        for (let g = 0; g < groups; g++){
          const base = at + 16 + g * 12;
          const start = cmap.readUInt32BE(base), end = cmap.readUInt32BE(base + 4);
          if (cp >= start && cp <= end) return cmap.readUInt32BE(base + 8) + cp - start;
        }
      }else if (format === 4 && cp <= 0xffff){
        const segments = cmap.readUInt16BE(at + 6) >> 1;
        const endAt = at + 14, startAt = endAt + segments * 2 + 2, deltaAt = startAt + segments * 2, rangeAt = deltaAt + segments * 2;
        for (let i = 0; i < segments; i++){
          const start = cmap.readUInt16BE(startAt + i * 2);
          if (cp < start || cp > cmap.readUInt16BE(endAt + i * 2)) continue;
          const delta = cmap.readInt16BE(deltaAt + i * 2), range = cmap.readUInt16BE(rangeAt + i * 2);
          if (range === 0) return (cp + delta) & 0xffff;
          const glyph = cmap.readUInt16BE(rangeAt + i * 2 + range + (cp - start) * 2);
          return glyph ? (glyph + delta) & 0xffff : 0;
        }
      }
    }
    return 0;
  };
}

/* 保留文件路径入口，供现有检查脚本调用。 */
export function fontGlyph(file){
  return fontGlyphBuffer(readFileSync(file));
}
