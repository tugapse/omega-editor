import { ProjectResponse } from '../../api/models/omega-api.models';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.home.home_utils');

export type ProjectSort = 'recent' | 'name' | 'created';
export type ProjectView = 'grid' | 'list';

export function isArchived(project: ProjectResponse): boolean {
  return project.status === 'archived';
}

/** When the project was last touched: opened in the editor, or modified. */
export function lastActivity(project: ProjectResponse): string {
  const opened = project.lastOpenedAt ?? '';
  const updated = project.updatedAt ?? '';
  return opened > updated ? opened : updated;
}

/** By name or description; archived projects only when asked for. */
export function filterProjects(projects: ProjectResponse[], query: string, showArchived = false): ProjectResponse[] {
  const q = query.trim().toLowerCase();
  return projects.filter(
    (p) =>
      (showArchived || !isArchived(p)) &&
      (!q || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)),
  );
}

export function sortProjects(projects: ProjectResponse[], sort: ProjectSort): ProjectResponse[] {
  const byName = (a: ProjectResponse, b: ProjectResponse) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true });
  const copy = [...projects];
  if (sort === 'name') return copy.sort(byName);
  if (sort === 'created') return copy.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || byName(a, b));
  return copy.sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)) || byName(a, b));
}

/** The projects to continue: opened before, not archived, newest first. */
export function continueProjects(projects: ProjectResponse[], max = 3): ProjectResponse[] {
  return projects
    .filter((p) => !!p.lastOpenedAt && !!p.lastSceneId && !!p.lastSceneName && !isArchived(p))
    .sort((a, b) => (b.lastOpenedAt ?? '').localeCompare(a.lastOpenedAt ?? ''))
    .slice(0, max);
}

/** "3 scenes · 12 MB", or "" when the API gave no stats. */
export function projectSummary(project: ProjectResponse, formatBytes: (n: number) => string): string {
  const s = project.stats;
  if (!s) return '';
  const scenes = `${s.sceneCount} scene${s.sceneCount === 1 ? '' : 's'}`;
  return s.assetCount ? `${scenes} · ${formatBytes(s.sizeBytes)}` : scenes;
}

/**
 * The scene "Open in editor" goes to: the last one opened, else the start
 * scene, else the most recently changed one (null: the project has none).
 */
export function sceneToOpen<T extends { id: string; updatedAt?: string }>(project: ProjectResponse, scenes: T[]): T | null {
  return (
    scenes.find((s) => s.id === project.lastSceneId) ??
    scenes.find((s) => s.id === project.settings?.startScene) ??
    [...scenes].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))[0] ??
    null
  );
}

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", or the date. */
export function relativeTime(iso: string | null | undefined, now = new Date()): string {
  if (!iso) return '';
  const then = new Date(iso);
  if (isNaN(then.getTime())) return '';
  const s = Math.round((now.getTime() - then.getTime()) / 1000);
  if (s < 60) return tr('status.relative_time_just_now');
  const m = Math.floor(s / 60);
  if (m < 60) return tr('status.relative_time_minutes_ago', { m: m });
  const h = Math.floor(m / 60);
  if (h < 24) return tr('status.relative_time_hours_ago', { h: h });
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 30) return tr('status.relative_time_days_ago', { d: d });
  return then.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Why a project name cannot be used, or null. */
export function projectNameError(name: string, projects: ProjectResponse[], selfId?: string): string | null {
  const n = name.trim();
  if (!n) return tr('error.project_name_empty');
  if (n.length > 100) return tr('error.project_name_too_long');
  const lower = n.toLowerCase();
  if (projects.some((p) => p.id !== selfId && p.name.trim().toLowerCase() === lower)) return tr('error.project_name_exists');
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
  if (!n || n === '.scene') return tr('error.scene_name_empty');
  if (/[\\/<>:"|?*]/.test(n)) return tr('error.scene_name_invalid_chars_2');
  const file = sceneFileName(n).toLowerCase();
  if (taken.some((t) => t.toLowerCase() === file)) return tr('error.scene_name_exists');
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
