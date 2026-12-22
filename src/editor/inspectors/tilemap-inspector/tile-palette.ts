/** The cells of a tile set picture shown as a palette: CSS for one tile of a columns × rows grid. */
export class TilePalette {
  /** At most this many tiles are listed (a big sheet would make thousands of buttons). */
  static readonly MAX_TILES = 1024;

  static count(columns: number, rows: number): number {
    return Math.min(TilePalette.MAX_TILES, Math.max(1, Math.floor(columns)) * Math.max(1, Math.floor(rows)));
  }

  /** background-size and background-position that show tile `index` of the picture in a box. */
  static style(url: string, columns: number, rows: number, index: number): Record<string, string> {
    const cols = Math.max(1, Math.floor(columns)), rws = Math.max(1, Math.floor(rows));
    const col = index % cols, row = Math.floor(index / cols);
    const x = cols > 1 ? (col / (cols - 1)) * 100 : 0, y = rws > 1 ? (row / (rws - 1)) * 100 : 0;
    return {
      'background-image': `url("${url}")`,
      'background-size': `${cols * 100}% ${rws * 100}%`,
      'background-position': `${x}% ${y}%`,
    };
  }
}
