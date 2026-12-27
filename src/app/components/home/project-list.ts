import { ProjectResponse } from "../../api/models/omega-api.models";
import { scoped } from "../../../i18n/i18n";

const tr = scoped("app.home.home_utils");

export type ProjectSort = "recent" | "name" | "created";
export type ProjectView = "grid" | "list";

/** Filters, sorts and sums up the projects. */
export class ProjectList {
  /**
   * Checks if a given project is marked as archived.
   * @param {ProjectResponse} project The project to check.
   * @returns {boolean} True if the project status is 'archived', false otherwise.
   */
  static isArchived(project: ProjectResponse): boolean {
    return project.status === "archived";
  }

  /**
   * Determines the last activity time for a project, based on when it was last opened or updated.
   * @param {ProjectResponse} project The project to analyze.
   * @returns {string} The ISO string representing the latest activity time.
   */
  static lastActivity(project: ProjectResponse): string {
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
  static filter(
    projects: ProjectResponse[],
    query: string,
    showArchived = false,
  ): ProjectResponse[] {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (showArchived || !ProjectList.isArchived(p)) &&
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
  static sort(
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
      (a, b) => ProjectList.lastActivity(b).localeCompare(ProjectList.lastActivity(a)) || byName(a, b),
    );
  }

  /**
   * Selects the projects that the user is most likely to continue working on.
   * These are projects that have been opened before, are not archived, and have scene data.
   * @param {ProjectResponse[]} projects The array of projects to evaluate.
   * @param {number} [max=3] The maximum number of projects to return.
   * @returns {ProjectResponse[]} An array containing the top 'max' projects to continue.
   */
  static toContinue(
    projects: ProjectResponse[],
    max = 3,
  ): ProjectResponse[] {
    return projects
      .filter(
        (p) =>
          !!p.lastOpenedAt &&
          !!p.lastSceneId &&
          !!p.lastSceneName &&
          !ProjectList.isArchived(p),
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
  static summary(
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
  static sceneToOpen<T extends { id: string; updatedAt?: string }>(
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
   * The scene a game starts with, as Build picks it: the project's start scene, or the first one by name.
   * @template T The type of scene object, which must have an 'id' and a 'filename'.
   * @param {ProjectResponse} project The project containing scene metadata.
   * @param {T[]} scenes An array of all scenes belonging to the project.
   * @returns {T | null} The main scene, or null in a project without scenes.
   */
  static mainScene<T extends { id: string; filename: string }>(project: ProjectResponse, scenes: T[]): T | null {
    return (
      scenes.find((s) => s.id === project.settings?.startScene) ??
      [...scenes].sort((a, b) => a.filename.localeCompare(b.filename))[0] ??
      null
    );
  }
}
