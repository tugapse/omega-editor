import { ProjectResponse } from "../../api/models/omega-api.models";
import { scoped } from "../../../i18n/i18n";

const tr = scoped("app.home.home_utils");

export type ProjectSort = "recent" | "name" | "created";
export type ProjectView = "grid" | "list";

/**
 * @typedef {'recent' | 'name' | 'created'} ProjectSort
 * @typedef {'grid' | 'list'} ProjectView
 */

/**
 * Checks if a given project is marked as archived.
 * @param {ProjectResponse} project The project to check.
 * @returns {boolean} True if the project status is 'archived', false otherwise.
 */
export function isArchived(project: ProjectResponse): boolean {
  return project.status === "archived";
}

/**
 * Determines the last activity time for a project, based on when it was last opened or updated.
 * @param {ProjectResponse} project The project to analyze.
 * @returns {string} The ISO string representing the latest activity time.
 */
export function lastActivity(project: ProjectResponse): string {
  const opened = project.lastOpenedAt ?? "";
  const updated = project.updatedAt ?? "";
  return opened > updated ? opened : updated;
}

/**
 * Filters a list of projects based on a search query and archive visibility setting.
 * @param {ProjectResponse[]} projects The array of projects to filter.
 * @param {string} query The search string to match against project names or descriptions.
 * @param {boolean} [showArchived=false] Whether to include archived projects in the results.
 * @returns {ProjectResponse[]} The filtered array of projects.
 */
export function filterProjects(
  projects: ProjectResponse[],
  query: string,
  showArchived = false,
): ProjectResponse[] {
  const q = query.trim().toLowerCase();
  return projects.filter(
    (p) =>
      (showArchived || !isArchived(p)) &&
      (!q ||
        p.name.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)),
  );
}

/**
 * Sorts an array of projects according to the specified sorting criteria.
 * @param {ProjectResponse[]} projects The array of projects to sort.
 * @param {ProjectSort} sort The criteria for sorting ('recent', 'name', or 'created').
 * @returns {ProjectResponse[]} A new, sorted array of projects.
 */
export function sortProjects(
  projects: ProjectResponse[],
  sort: ProjectSort,
): ProjectResponse[] {
  const byName = (a: ProjectResponse, b: ProjectResponse) =>
    a.name.localeCompare(b.name, undefined, {
      sensitivity: "base",
      numeric: true,
    });
  const copy = [...projects];
  if (sort === "name") return copy.sort(byName);
  if (sort === "created")
    return copy.sort(
      (a, b) =>
        (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || byName(a, b),
    );
  return copy.sort(
    (a, b) => lastActivity(b).localeCompare(lastActivity(a)) || byName(a, b),
  );
}

/**
 * Selects the projects that the user is most likely to continue working on.
 * These are projects that have been opened before, are not archived, and have scene data.
 * @param {ProjectResponse[]} projects The array of projects to evaluate.
 * @param {number} [max=3] The maximum number of projects to return.
 * @returns {ProjectResponse[]} An array containing the top 'max' projects to continue.
 */
export function continueProjects(
  projects: ProjectResponse[],
  max = 3,
): ProjectResponse[] {
  return projects
    .filter(
      (p) =>
        !!p.lastOpenedAt &&
        !!p.lastSceneId &&
        !!p.lastSceneName &&
        !isArchived(p),
    )
    .sort((a, b) => (b.lastOpenedAt ?? "").localeCompare(a.lastOpenedAt ?? ""))
    .slice(0, max);
}

/**
 * Generates a summary string for a project, including scene count and file size if available.
 * @param {ProjectResponse} project The project for which to generate the summary.
 * @param {(n: number) => string} formatBytes A function to format byte counts into human-readable strings.
 * @returns {string} The formatted summary string (e.g., "3 scenes · 12 MB").
 */
export function projectSummary(
  project: ProjectResponse,
  formatBytes: (n: number) => string,
): string {
  const s = project.stats;
  if (!s) return "";
  const scenes = `${s.sceneCount} scene${s.sceneCount === 1 ? "" : "s"}`;
  return s.assetCount ? `${scenes} · ${formatBytes(s.sizeBytes)}` : scenes;
}

/**
 * Determines which scene should be opened when a project is loaded.
 * Priority order: 1. Last opened scene, 2. Start scene from settings, 3. Most recently updated scene, 4. null.
 * @template T The type of scene object, which must have an 'id' and optionally 'updatedAt'.
 * @param {ProjectResponse} project The project containing scene metadata.
 * @param {T[]} scenes An array of all scenes belonging to the project.
 * @returns {T | null} The scene object to open, or null if none can be determined.
 */
export function sceneToOpen<T extends { id: string; updatedAt?: string }>(
  project: ProjectResponse,
  scenes: T[],
): T | null {
  return (
    scenes.find((s) => s.id === project.lastSceneId) ??
    scenes.find((s) => s.id === project.settings?.startScene) ??
    [...scenes].sort((a, b) =>
      (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""),
    )[0] ??
    null
  );
}

/**
 * Converts an ISO date string into a human-readable relative time string (e.g., "5 min ago", "yesterday").
 * @param {string | null | undefined} iso The ISO date string of the event.
 * @param {Date} [now=new Date()] The reference date/time for comparison.
 * @returns {string} The relative time string, or an empty string if the input is invalid.
 */
export function relativeTime(
  iso: string | null | undefined,
  now = new Date(),
): string {
  if (!iso) return "";
  const then = new Date(iso);
  if (isNaN(then.getTime())) return "";
  const s = Math.round((now.getTime() - then.getTime()) / 1000);
  if (s < 60) return tr("status.relative_time_just_now");
  const m = Math.floor(s / 60);
  if (m < 60) return tr("status.relative_time_minutes_ago", { m: m });
  const h = Math.floor(m / 60);
  if (h < 24) return tr("status.relative_time_hours_ago", { h: h });
  const d = Math.floor(h / 24);
  if (d === 1) return "yesterday";
  if (d < 30) return tr("status.relative_time_days_ago", { d: d });
  return then.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Validates a proposed project name against existing projects and length constraints.
 * @param {string} name The name proposed by the user.
 * @param {ProjectResponse[]} projects The list of all existing projects.
 * @param {string} [selfId] The ID of the current user's project (to exclude self from uniqueness check).
 * @returns {string | null} An error message string if validation fails, or null if the name is valid.
 */
export function projectNameError(
  name: string,
  projects: ProjectResponse[],
  selfId?: string,
): string | null {
  const n = name.trim();
  if (!n) return tr("error.project_name_empty");
  if (n.length > 100) return tr("error.project_name_too_long");
  const lower = n.toLowerCase();
  if (
    projects.some(
      (p) => p.id !== selfId && p.name.trim().toLowerCase() === lower,
    )
  )
    return tr("error.project_name_exists");
  return null;
}

/**
 * Converts a scene name into its corresponding file name, ensuring the ".scene" extension is present.
 * @param {string} name The desired scene name.
 * @returns {string} The full file name, including the extension if necessary.
 */
export function sceneFileName(name: string): string {
  const n = name.trim();
  return /\.scene$/i.test(n) ? n : `${n}.scene`;
}

/**
 * Strips the file extension from a scene file name to get the display name.
 * @param {string} fileName The full file name (e.g., "Level 1.scene").
 * @returns {string} The name without the extension (e.g., "Level 1").
 */
export function sceneDisplayName(fileName: string): string {
  return fileName.replace(/\.scene$/i, "");
}

/**
 * Validates a proposed scene name against naming conventions and existing scene file names.
 * @param {string} name The name proposed by the user.
 * @param {string[]} taken An array of scene file names already in use.
 * @returns {string | null} An error message string if validation fails, or null if the name is valid.
 */
export function sceneNameError(name: string, taken: string[]): string | null {
  const n = name.trim();
  if (!n || n === ".scene") return tr("error.scene_name_empty");
  if (/[\\/<>:"|?*]/.test(n)) return tr("error.scene_name_invalid_chars_2");
  const file = sceneFileName(n).toLowerCase();
  if (taken.some((t) => t.toLowerCase() === file))
    return tr("error.scene_name_exists");
  return null;
}

/**
 * Generates a unique, non-colliding copy name by appending a numerical suffix (e.g., "Name 2", "Name 3").
 * @param {string} base The original name.
 * @param {string[]} taken An array of names already in use (case-insensitive comparison).
 * @returns {string} A unique name that is not present in the 'taken' list.
 */
export function freeCopyName(base: string, taken: string[]): string {
  const set = new Set(taken.map((t) => t.toLowerCase()));
  if (!set.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) {
    const candidate = `${base} ${i}`;
    if (!set.has(candidate.toLowerCase())) return candidate;
  }
}

/**
 * Generates a consistent, deterministic hue value (0-359) based on a project's ID.
 * @param {string} id The unique identifier of the project.
 * @returns {number} The calculated hue value.
 */
export function projectHue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 360;
}

/**
 * Generates a short, standardized initials abbreviation for a project name.
 * Handles single-word and multi-word names.
 * @param {string} name The full name of the project.
 * @returns {string} The two-letter abbreviation (e.g., "TE" for "Terrain Example").
 */
export function projectInitials(name: string): string {
  const words = name
    .trim()
    .split(/[\s_\-.]+/)
    .filter(Boolean);
  if (!words.length) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
