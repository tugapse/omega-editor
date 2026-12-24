/** Finds the bone of the other side by its name. */
export class BoneNames {
  /** "LeftArm" for "RightArm", "arm_r" for "arm_l", "Bip01 L Hand" for "Bip01 R Hand"; the same name when it has no side. */
  static mirrored(name: string): string {
    const words = name.replace(/left|right/gi, (side) => BoneNames.like(side, side.toLowerCase() === 'left' ? 'right' : 'left'));
    if (words !== name) return words;
    return name.replace(/(^|[._\- :])([lr])(?=$|[._\- ])/i, (_, before: string, side: string) => before + BoneNames.like(side, side.toLowerCase() === 'l' ? 'r' : 'l'));
  }

  /** A word in the capitals of another. */
  private static like(model: string, word: string): string {
    if (model === model.toUpperCase()) return word.toUpperCase();
    return model[0] === model[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;
  }
}
