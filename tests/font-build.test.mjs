import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fontGlyph, fontGlyphBuffer } from '../scripts/font-coverage.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('fontGlyphBuffer rejects buffers without a valid WOFF2 signature', () => {
  assert.throws(() => fontGlyphBuffer(Buffer.from('not a font')), /不是 WOFF2 文件/);
  assert.throws(() => fontGlyphBuffer(new Uint8Array(Buffer.from('wOF2'))), /不是 WOFF2 文件/);
});

test('font glyph readers parse bundled local WOFF2 files', () => {
  const zcoolPath = join(root, 'fonts', 'zcool-ui.woff2');
  const zcoolBytes = readFileSync(zcoolPath);
  const knownChineseGlyph = '今'.codePointAt(0);
  assert.ok(fontGlyph(zcoolPath)(knownChineseGlyph) > 0);
  assert.ok(fontGlyphBuffer(zcoolBytes)(knownChineseGlyph) > 0);
  assert.ok(fontGlyphBuffer(new Uint8Array(zcoolBytes))(knownChineseGlyph) > 0);

  const jetbrainsBytes = readFileSync(join(root, 'fonts', 'jetbrains-mono-400.woff2'));
  assert.ok(fontGlyphBuffer(jetbrainsBytes)(65) > 0);
});
