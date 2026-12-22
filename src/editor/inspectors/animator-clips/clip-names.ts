/** Names for the clips an animator gets from a file. Pure. */
export class ClipNames {
  /** A file's name without its folder and extension: `Anims/Run Fast.dae` → "Run Fast". */
  static stem(fileName: string): string {
    return fileName.split('/').pop()!.replace(/\.[^.]+$/, '') || fileName;
  }

  /**
   * The names of a file's clips: the file's name for a single clip (whose own name is often
   * "Animation" or "mixamo.com"), "<file>: <clip>" for several. None is one of `taken`: a
   * repeated name gets a number.
   */
  static forFile(fileName: string, clipNames: readonly string[], taken: readonly string[]): string[] {
    const stem = ClipNames.stem(fileName);
    const used = new Set(taken);
    return clipNames.map((own, i) => {
      const name = ClipNames.unique(clipNames.length === 1 ? stem : `${stem}: ${own || i + 1}`, used);
      used.add(name);
      return name;
    });
  }

  /** `name`, or "name 2", "name 3"… when it is taken. */
  static unique(name: string, taken: ReadonlySet<string>): string {
    if (!taken.has(name)) return name;
    let n = 2;
    while (taken.has(`${name} ${n}`)) n++;
    return `${name} ${n}`;
  }
}
