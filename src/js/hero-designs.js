import colorways from './wallpaper-colors.js';

const families = new Map(colorways.flatMap(ids => ids.map(id => [id, ids[0]])));

export function selectRecentModels(projects, limit = 9) {
  return projects.filter(project => project.workType === '3d' && project.sourceFiles?.length && Number.isFinite(Date.parse(project.addedAt)))
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt) || a.title.localeCompare(b.title)).slice(0, limit);
}

export function selectHeroDesigns(projects, limit = 18) {
  const groups = new Map();
  for (const project of projects) {
    if (project.workType !== 'wallpaper') continue;
    const collection = project.collection || 'Studio Viana';
    if (!groups.has(collection)) groups.set(collection, []);
    groups.get(collection).push(project);
  }
  const selected = [], seen = new Set(), designs = new Set();
  const queues = [...groups.values()];
  while (selected.length < limit && queues.some(group => group.length)) {
    for (const group of queues) {
      let project;
      do { project = group.shift(); } while (project && (seen.has(project.cover) || designs.has(families.get(project.id) ?? project.id)));
      if (!project) continue;
      seen.add(project.cover);
      designs.add(families.get(project.id) ?? project.id);
      selected.push(project);
      if (selected.length === limit) break;
    }
  }
  return selected;
}
