/** Frame numbers written as text: "0-3, 6, 4" ↔ [0, 1, 2, 3, 6, 4]. */
export class FrameList {
  /** The most frames a typed range gives, so a typo does not make millions. */
  static readonly MAX = 1024;

  /** The frames typed, or null when the text is not a list of numbers and ranges. */
  static parse(text: string): number[] | null {
    const out: number[] = [];
    for (const part of text.split(/[,;\s]+/).filter(Boolean)) {
      const m = /^(\d+)(?:-(\d+))?$/.exec(part);
      if (!m) return null;
      const a = Number(m[1]), b = m[2] === undefined ? a : Number(m[2]);
      const step = a <= b ? 1 : -1;
      for (let f = a; ; f += step) {
        out.push(f);
        if (out.length > FrameList.MAX) return null;
        if (f === b) break;
      }
    }
    return out.length ? out : null;
  }

  /** The frames as short text: runs of 3 or more going up by one become ranges. */
  static format(frames: readonly number[]): string {
    const parts: string[] = [];
    for (let i = 0; i < frames.length; ) {
      let j = i;
      while (j + 1 < frames.length && frames[j + 1] === frames[j] + 1) j++;
      if (j - i >= 2) parts.push(`${frames[i]}-${frames[j]}`);
      else for (let k = i; k <= j; k++) parts.push(String(frames[k]));
      i = j + 1;
    }
    return parts.join(', ');
  }
}
