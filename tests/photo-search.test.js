import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closestWallpapers } from '../src/js/photo-search.js';
import { selectHeroDesigns } from '../src/js/hero-designs.js';
import { createColorways } from '../src/js/colorways.js';
import wallpapers from '../src/generated/wallpaper-catalogue.js';
import featured from '../src/generated/wallpaper-featured.js';
import samples from '../src/generated/wallpaper-search.json' with { type: 'json' };

const colors = createColorways(wallpapers);
test('homepage has 18 separate hero designs and six different curated pieces', () => {
  const hero = selectHeroDesigns(featured);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/project.html\?id=([^"]+)" class="showcase-item"/g)].map(m => m[1]);
  assert.equal(hero.length, 18);
  assert.equal(ids.length, 6);
  assert.equal(new Set([...hero.map(colors.key), ...ids.map(id => colors.key({id}))]).size, 24);
  assert.doesNotMatch(html, /stone-bloom-signature|visual-search-button/);
  assert.doesNotMatch(html, /detail-previews\/wallpaper-/);
  assert.match(html, /hero-previews\/legacy-1\.jpg" alt="Floral Branch Wallpaper"[^>]*loading="eager"/);
  assert.equal((html.match(/src="\.\/src\/generated\/hero-previews\//g) || []).length, 6);
});

test('photo search is wallpaper-only and keeps the closest color per design', () => {
  const byId = new Map(wallpapers.map(p => [p.id, p]));
  const installed = new Set(['floral-branch-wall','fairy-garden-wall','misty-forest-wall','arch-tree-mural','jungle-classic-wall']);
  for (const [id] of samples) assert.ok(installed.has(id) || byId.get(id)?.workType === 'wallpaper');
  const [id, data] = samples[4];
  const ids = closestWallpapers(Buffer.from(data, 'base64'));
  assert.equal(ids[0], id);
  assert.equal(new Set(ids.map(id => colors.key({id}))).size, 8);
});
