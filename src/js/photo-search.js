import listings from '../generated/wallpaper-search.json' with { type: 'json' };
import families from './wallpaper-colors.js';

const family = new Map(families.flatMap(ids => ids.map(id => [id, ids[0]])));
const side = 16;
let samples;

// Compare color, light/dark layout and local pattern contrast separately.
function describe(rgb) {
  const light = new Float32Array(side * side);
  let mean = 0;
  for (let i = 0; i < light.length; i++) {
    const j = i * 3;
    light[i] = .299 * rgb[j] + .587 * rgb[j + 1] + .114 * rgb[j + 2];
    mean += light[i] / light.length;
  }
  let variance = 0;
  for (const level of light) variance += (level - mean) ** 2;
  const spread = Math.max(8, Math.sqrt(variance / light.length));
  for (let i = 0; i < light.length; i++) light[i] = (light[i] - mean) / spread;
  return { rgb, light };
}

function distance(a, b) {
  let color = 0, layout = 0, texture = 0;
  for (let i = 0; i < a.rgb.length; i++) color += Math.abs(a.rgb[i] - b.rgb[i]);
  for (let i = 0; i < a.light.length; i++) {
    layout += Math.abs(a.light[i] - b.light[i]);
    if (i % side) texture += Math.abs(Math.abs(a.light[i] - a.light[i-1]) - Math.abs(b.light[i] - b.light[i-1]));
    if (i >= side) texture += Math.abs(Math.abs(a.light[i] - a.light[i-side]) - Math.abs(b.light[i] - b.light[i-side]));
  }
  return color / 180 + layout + texture * .3;
}

export function closestWallpapers(rgb, limit = 8) {
  samples ??= listings.map(([id, data]) => [id, describe(Uint8Array.from(atob(data), ch => ch.charCodeAt(0)))]);
  const query = describe(rgb);
  const ranked = samples.map(([id, sample]) => ({ id, distance: distance(query, sample) }))
    .sort((a, b) => a.distance - b.distance);
  const seen = new Set(), ids = [];
  for (const { id } of ranked) {
    const key = family.get(id) ?? id;
    if (seen.has(key)) continue;
    seen.add(key);
    ids.push(id);
    if (ids.length === limit) break;
  }
  return ids;
}

export async function searchPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP photo.');
  if (file.size > 4 * 1024 * 1024) throw new Error('Choose a photo under 4 MB.');
  const image = await createImageBitmap(file).catch(() => { throw new Error('Could not read this image. Try a different photo.'); });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eee9e2';
  ctx.fillRect(0, 0, side, side);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, side, side);
  image.close();
  return closestWallpapers(ctx.getImageData(0, 0, side, side).data.filter((_, i) => i % 4 !== 3));
}
