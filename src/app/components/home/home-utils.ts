import { ProjectResponse } from '../../api/models/omega-api.models';
import { RecentOpen } from '../../services/recent-projects';

export type ProjectSort = 'recent' | 'name' | 'created';
export type ProjectView = 'grid' | 'list';

/** A project with when it was last opened in this browser. */
export interface ProjectItem {
  project: ProjectResponse;
  recent: RecentOpen | null;
}

export function projectItems(projects: ProjectResponse[], recent: RecentOpen[]): ProjectItem[] {
  const byId = new Map(recent.map((r) => [r.projectId, r]));
  return projects.map((project) => ({ project, recent: byId.get(project.id) ?? null }));
}

/** When the project was last touched: opened here, or modified. */
export function lastActivity(item: ProjectItem): string {
  const opened = item.recent?.openedAt ?? '';
  const updated = item.project.updatedAt ?? '';
  return opened > updated ? opened : updated;
}

export function filterProjects(items: ProjectItem[], query: string): ProjectItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    ({ project }) => project.name.toLowerCase().includes(q) || (project.description ?? '').toLowerCase().includes(q),
  );
}

export function sortProjects(items: ProjectItem[], sort: ProjectSort): ProjectItem[] {
  const byName = (a: ProjectItem, b: ProjectItem) =>
    a.project.name.localeCompare(b.project.name, undefined, { sensitivity: 'base', numeric: true });
  const copy = [...items];
  if (sort === 'name') return copy.sort(byName);
  if (sort === 'created') return copy.sort((a, b) => (b.project.createdAt ?? '').localeCompare(a.project.createdAt ?? '') || byName(a, b));
  return copy.sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)) || byName(a, b));
}

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", or the date. */
export function relativeTime(iso: string | null | undefined, now = new Date()): string {
  if (!iso) return '';
  const then = new Date(iso);
  if (isNaN(then.getTime())) return '';
  const s = Math.round((now.getTime() - then.getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d} days ago`;
  return then.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Why a project name cannot be used, or null. */
export function projectNameError(name: string, projects: ProjectResponse[], selfId?: string): string | null {
  const n = name.trim();
  if (!n) return 'Give the project a name.';
  if (n.length > 100) return 'Names are at most 100 characters.';
  const lower = n.toLowerCase();
  if (projects.some((p) => p.id !== selfId && p.name.trim().toLowerCase() === lower)) return 'You already have a project with this name.';
  return null;
}

/** The file name of a scene called `name` (adds ".scene"). */
export function sceneFileName(name: string): string {
  const n = name.trim();
  return /\.scene$/i.test(n) ? n : `${n}.scene`;
}

/** The name shown for a scene file ("Level 1.scene" → "Level 1"). */
export function sceneDisplayName(fileName: string): string {
  return fileName.replace(/\.scene$/i, '');
}

/** Why a scene name cannot be used (taken by another scene in the same folder), or null. */
export function sceneNameError(name: string, taken: string[]): string | null {
  const n = name.trim();
  if (!n || n === '.scene') return 'Give the scene a name.';
  if (/[\\/<>:"|?*]/.test(n)) return 'Names cannot contain \\ / < > : " | ? *';
  const file = sceneFileName(n).toLowerCase();
  if (taken.some((t) => t.toLowerCase() === file)) return 'A scene with this name already exists.';
  return null;
}

/** "Name", or "Name 2", "Name 3"… so it is not in `taken` (compared without case). */
export function freeCopyName(base: string, taken: string[]): string {
  const set = new Set(taken.map((t) => t.toLowerCase()));
  if (!set.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) {
    const candidate = `${base} ${i}`;
    if (!set.has(candidate.toLowerCase())) return candidate;
  }
}

/** A hue (0–359) of a project's own, the same every time. */
export function projectHue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 360;
}

/** "Terrain Example" → "TE", "test" → "TE", "my-cool_game" → "MC". */
export function projectInitials(name: string): string {
  const words = name.trim().split(/[\s_\-.]+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
