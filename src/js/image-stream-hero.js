import { projects } from './projects.js';
import { selectHeroDesigns, selectRecentModels } from './hero-designs.js';
import { allowsMotion } from './motion-policy.js';
import { corridorTransform, galleryTransform, heroFrames } from './hero-projection.js';

const hero = document.querySelector('[data-image-stream-hero]');
if (hero) {
  const wide = window.matchMedia('(min-width: 801px)');
  const style = document.createElement('style');
  style.textContent = heroFrames();
  hero.append(style);
  let renderedKey;
  function render() {
    const mode = document.documentElement.dataset.studioMode === '3d' ? '3d' : 'wallpaper';
    // The corridor is a layout, not an animation: a narrow screen cannot hold it,
    // but a motion preference only decides whether the cards travel along it.
    const corridor = wide.matches;
    const moving = corridor && allowsMotion();
    const key = `${mode}:${corridor}:${moving}`;
    if (key === renderedKey) return;
    renderedKey = key;
    hero.dataset.presentation = corridor ? 'corridor' : 'still';
    for (const stage of hero.querySelectorAll('[data-stream-mode]')) stage.replaceChildren();
    const stage = hero.querySelector(`[data-stream-mode="${mode}"]`);
    // Nine cards on each wallpaper rail restores the original continuous
    // corridor; five per side left visible gaps between projected cards.
    const limit = corridor ? (mode === '3d' ? 6 : 18) : 3;
    const designs = mode === '3d' ? selectRecentModels(projects, limit) : selectHeroDesigns(projects.filter(project => project.heroCover || project.id.startsWith('local-')), limit);
    stage.style.setProperty('--stream-count', String(designs.length));
    designs.forEach((design, index) => {
      const slot = document.createElement('div');
      slot.className = 'image-stream-slot';
      if (corridor) {
        const sideCount = Math.ceil(designs.length / 2);
        const direction = index < sideCount ? 1 : -1;
        const position = mode === '3d' ? index : index % sideCount;
        const count = mode === '3d' ? designs.length : (direction === 1 ? sideCount : designs.length - sideCount);
        const progress = (position + .5) / count;
        const duration = mode === '3d' ? 36 : 30;
        slot.style.transform = mode === '3d' ? galleryTransform(progress) : corridorTransform(progress, direction);
        if (moving) {
          slot.style.animationName = mode === '3d' ? 'stream-gallery' : direction === 1 ? 'stream-right' : 'stream-left';
          slot.style.animationDuration = `${duration}s`;
          slot.style.animationDelay = `${-progress * duration}s`;
          slot.style.animationTimingFunction = 'linear';
          slot.style.animationIterationCount = 'infinite';
          slot.style.animationFillMode = 'both';
        } else if (mode !== '3d') {
          // A still corridor carries no animation at all, because a global
          // reduced-motion rule strips animations and would take the negative
          // delay that holds each card in place with them. The transform above
          // already positions the card; only the depth order the keyframes
          // would have applied still has to be set.
          slot.style.zIndex = String(Math.round(progress * 100) + 1);
        }
      }
      const card = document.createElement('a');
      card.className = 'image-stream-card';
      card.href = `project.html?id=${encodeURIComponent(design.id)}`;
      card.setAttribute('aria-label', `View ${design.title}`);
      card.draggable = false;
      const image = document.createElement('img');
      image.src = design.heroCover || design.thumbnail || design.cover;
      image.alt = design.title;
      image.width = 640; image.height = 800;
      image.draggable = false;
      image.decoding = 'async';
      image.fetchPriority = index === 0 ? 'high' : 'auto';
      card.append(image);
      slot.append(card);
      stage.append(slot);
    });
  }
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-studio-mode'] });
  wide.addEventListener('change', render);
  window.addEventListener('studio:motion-change', render);
  window.addEventListener('studio:model-catalogue-updated', () => { renderedKey = undefined; render(); });
  new IntersectionObserver(([entry]) => hero.classList.toggle('stream-offscreen', !entry.isIntersecting)).observe(hero);
}
