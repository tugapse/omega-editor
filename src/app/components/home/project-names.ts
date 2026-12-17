import { ProjectResponse } from '../../api/models/omega-api.models';
import { scoped } from '../../../i18n/i18n';

const tr = scoped("app.home.home_utils");

/** Names of projects and scenes: their checks and free copies. */
export class ProjectNames {
  /**
   * Validates a proposed project name against existing projects and length constraints.
   * @param {string} name The name proposed by the user.
   * @param {ProjectResponse[]} projects The list of all existing projects.
   * @param {string} [selfId] The ID of the current user's project (to exclude self from uniqueness check).
   * @returns {string | null} An error message string if validation fails, or null if the name is valid.
   */
  static projectError(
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
  static sceneFile(name: string): string {
    const n = name.trim();
    return /\.scene$/i.test(n) ? n : `${n}.scene`;
  }

  /**
   * Strips the file extension from a scene file name to get the display name.
   * @param {string} fileName The full file name (e.g., "Level 1.scene").
   * @returns {string} The name without the extension (e.g., "Level 1").
   */
  static sceneDisplay(fileName: string): string {
    return fileName.replace(/\.scene$/i, "");
  }

  /**
   * Validates a proposed scene name against naming conventions and existing scene file names.
   * @param {string} name The name proposed by the user.
   * @param {string[]} taken An array of scene file names already in use.
   * @returns {string | null} An error message string if validation fails, or null if the name is valid.
   */
  static sceneError(name: string, taken: string[]): string | null {
    const n = name.trim();
    if (!n || n === ".scene") return tr("error.scene_name_empty");
    if (/[\\/<>:"|?*]/.test(n)) return tr("error.scene_name_invalid_chars_2");
    const file = ProjectNames.sceneFile(n).toLowerCase();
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
  static freeCopy(base: string, taken: string[]): string {
    const set = new Set(taken.map((t) => t.toLowerCase()));
    if (!set.has(base.toLowerCase())) return base;
    for (let i = 2; ; i++) {
      const candidate = `${base} ${i}`;
      if (!set.has(candidate.toLowerCase())) return candidate;
    }
  }
}
