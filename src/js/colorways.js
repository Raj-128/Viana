import groups from './wallpaper-colors.js';

// The swatch sheet follows the flattened ID list, 32 samples per row.
// Resolve by ID so sorting, filtering and catalogue updates never change a SKU.
export function createColorways(projects) {
  const byId = new Map(projects.filter(p => p.workType === 'wallpaper').map(p => [p.id, p]));
  const families = new Map();
  const tiles = new Map();
  const chosen = new Map();
  for (const ids of groups) {
    const options = ids.map(id => byId.get(id)).filter(Boolean);
    for (const id of ids) tiles.set(id, tiles.size);
    if (options.length > 1) for (const option of options) families.set(option.id, options);
  }
  const key = p => families.get(p.id)?.[0].id ?? p.id;
  return {
    key,
    options: p => families.get(p.id) ?? [],
    select(p) { chosen.set(key(p), p); },
    group(matches) {
      const cards = new Map();
      for (const p of matches) {
        const id = key(p);
        if (!cards.has(id) || chosen.get(id) === p) cards.set(id, p);
      }
      return [...cards.values()];
    },
    position(p) {
      const tile = tiles.get(p.id);
      const rows = Math.ceil(tiles.size / 32);
      return { x: (tile % 32) * 100 / 31, y: Math.floor(tile / 32) * 100 / (rows - 1), rows };
    }
  };
}

export function showColors(host, colors, current, select) {
  const options = colors?.options(current) ?? [];
  host.hidden = !options.length;
  if (!options.length) {
    host.replaceChildren();
    delete host.dataset.family;
    return;
  }
  if (host.dataset.family !== colors.key(current)) {
    host.dataset.family = colors.key(current);
    const label = document.createElement('span');
    label.setAttribute('aria-live', 'polite');
    const rail = document.createElement('div');
    rail.className = 'color-rail';
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', 'Wallpaper colors');
    rail.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const index = [...rail.children].indexOf(event.target);
      const button = rail.children[(index + step + options.length) % options.length];
      button.focus({ preventScroll: true });
      button.click();
    };
    options.forEach((p, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = 'Color ' + (i + 1) + ' · ' + p.title;
      button.setAttribute('aria-label', button.title);
      button.dataset.color = p.id;
      const { x, y, rows } = colors.position(p);
      button.style.backgroundPosition = x + '% ' + y + '%';
      button.style.backgroundSize = '3200% ' + rows * 100 + '%';
      button.onclick = () => select(p);
      rail.append(button);
    });
    host.replaceChildren(label, rail);
    if (options.length > 4) {
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'next-color';
      next.textContent = 'Next →';
      next.setAttribute('aria-label', 'Next wallpaper color');
      next.onclick = () => {
        const active = rail.querySelector('[aria-pressed="true"]');
        (active.nextElementSibling || rail.firstElementChild).click();
      };
      host.append(next);
    }
  }
  host.firstChild.textContent = 'Color ' + (options.indexOf(current) + 1) + ' of ' + options.length;
  const rail = host.querySelector('.color-rail');
  for (const button of rail.children) {
    const active = button.dataset.color === current.id;
    button.setAttribute('aria-pressed', String(active));
    if (active) requestAnimationFrame(() => {
      rail.scrollLeft = button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2;
    });
  }
}
