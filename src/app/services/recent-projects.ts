/**
 * Projects and scenes opened in this browser, most recent first (the editor
 * records a scene when it opens). Kept in localStorage until the API keeps
 * it; a blocked storage just means no recent list.
 */
export interface RecentOpen {
  projectId: string;
  sceneId: string;
  sceneName: string;
  /** ISO-8601. */
  openedAt: string;
}

const KEY = 'omega.recentProjects';
const MAX = 30;

export function readRecent(): RecentOpen[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((r) => r && typeof r.projectId === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * One entry per project: opening a scene moves its project to the front.
 * With `keepName`, a name already recorded for that scene wins (the hub
 * records the file name before the editor knows only the scene's own name).
 */
export function recordOpened(projectId: string, sceneId: string, sceneName: string, now = new Date(), keepName = false): RecentOpen[] {
  const known = readRecent().find((r) => r.projectId === projectId && r.sceneId === sceneId)?.sceneName;
  const entry: RecentOpen = { projectId, sceneId, sceneName: (keepName && known) || sceneName, openedAt: now.toISOString() };
  const list = [entry, ...readRecent().filter((r) => r.projectId !== projectId)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* not remembered */
  }
  return list;
}

/** Forgets a project (deleted). */
export function forgetProject(projectId: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(readRecent().filter((r) => r.projectId !== projectId)));
  } catch {
    /* nothing to forget */
  }
}
