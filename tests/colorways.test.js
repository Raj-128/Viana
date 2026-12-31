import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import groups from '../src/js/wallpaper-colors.js';
import { createColorways } from '../src/js/colorways.js';

const [a, b, c] = groups[0].slice(0, 3).map(id => ({ id, workType: 'wallpaper' }));
const single = { id: 'single', workType: 'wallpaper' };
const model = { id: 'model', workType: '3d' };

test('one card per design retains all matching original product IDs', () => {
  const products = [a, single, b, model, c];
  const colors = createColorways(products);
  assert.deepEqual(colors.group(products), [a, single, model]);
  assert.deepEqual(colors.options(b), [a, b, c]);
  assert.deepEqual(colors.options(model), []);
  colors.select(c);
  assert.deepEqual(colors.group(products), [c, single, model]);
  assert.deepEqual(colors.group([b]), [b], 'exact code searches open the matching color');
  assert.deepEqual(colors.group([model, b, a]), [model, b]);
});

test('missing colorways leave singles intact and never shift swatch positions', () => {
  const full = createColorways([a, b, c]);
  const partial = createColorways([b, c]);
  assert.deepEqual(partial.options(c), [b, c]);
  assert.deepEqual(full.position(c), partial.position(c));
  assert.deepEqual(createColorways([b]).options(b), []);
});

test('each product belongs to one family and the swatch sheet covers every ID', async () => {
  const ids = groups.flat();
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(groups.every(group => group.length > 1));
  const sheet = await sharp(fileURLToPath(new URL('../src/assets/wallpaper-swatches.webp', import.meta.url))).metadata();
  assert.equal(sheet.width, 32 * 60);
  assert.equal(sheet.height, Math.ceil(ids.length / 32) * 46);
});
