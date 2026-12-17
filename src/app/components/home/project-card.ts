import { scoped } from '../../../i18n/i18n';

const tr = scoped("app.home.home_utils");

/** How a project shows in the lists: its colour, initials and times. */
export class ProjectCard {
  /**
   * Converts an ISO date string into a human-readable relative time string (e.g., "5 min ago", "yesterday").
   * @param {string | null | undefined} iso The ISO date string of the event.
   * @param {Date} [now=new Date()] The reference date/time for comparison.
   * @returns {string} The relative time string, or an empty string if the input is invalid.
   */
  static relativeTime(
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
   * Generates a consistent, deterministic hue value (0-359) based on a project's ID.
   * @param {string} id The unique identifier of the project.
   * @returns {number} The calculated hue value.
   */
  static hue(id: string): number {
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
  static initials(name: string): string {
    const words = name
      .trim()
      .split(/[\s_\-.]+/)
      .filter(Boolean);
    if (!words.length) return "?";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }
}
