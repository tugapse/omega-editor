/** How sizes and dates of assets show. */
export class AssetFormat {
  /**
   * Formats a raw byte count into a human-readable string (e.g., "1.5 MB").
   * @param bytes The size in bytes.
   * @returns A formatted string representation of the size.
   */
  static bytes(bytes: number): string {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const value = bytes / Math.pow(1024, i);
    return `${i === 0 ? value : value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
  }

  /**
   * Converts an ISO date string into a localized, readable date and time string.
   * @param iso The ISO date string.
   * @returns A formatted date string, or an empty string if the input is invalid.
   */
  static date(iso: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    return isNaN(date.getTime()) ? iso : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }
}
