import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';
import catalogue from '../src/generated/wallpaper-catalogue.js';

// Rebuild after importing wallpapers. Only public previews are sampled.
const studio = ['floral-branch-wall', 'fairy-garden-wall', 'misty-forest-wall',
  'arch-tree-mural', 'jungle-classic-wall'].map((id, index) => ({
  id, thumbnail: new URL('../src/generated/hero-previews/legacy-' + (index + 1) + '.jpg', import.meta.url)
}));
const items = [...catalogue.filter(p => p.workType === 'wallpaper'), ...studio];
const output = [];
let next = 0;
async function sample() {
  while (next < items.length) {
    const i = next++;
    const item = items[i];
    const read = url => sharp(fileURLToPath(url)).resize(16, 16, { fit: 'fill' })
      .removeAlpha().toColourspace('srgb').raw().toBuffer();
    const pixels = await read(item.thumbnail).catch(() => read(item.cover));
    output[i] = [item.id, pixels.toString('base64')];
  }
}
await Promise.all(Array.from({length: 6}, sample));
await writeFile(new URL('../src/generated/wallpaper-search.json', import.meta.url), JSON.stringify(output));
console.log('Indexed', output.length, 'wallpaper previews');
