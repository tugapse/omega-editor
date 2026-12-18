import { QualityOverrides, QualityProfileSet } from 'omega-game-engine';
import { PreviewQuality } from './preview-quality';

/** Changes to a set of profiles, each giving a new set. Pure. */
export class QualityProfileEdits {
  /**
   * Adds a profile at the end.
   * @param name The name wanted; a number follows it when it is taken.
   * @returns The set and the name given.
   */
  static add(set: QualityProfileSet, name: string, overrides: QualityOverrides): { set: QualityProfileSet; name: string } {
    let free = name;
    for (let n = 2; set.profiles.some((p) => p.name === free); n++) free = `${name} ${n}`;
    return { set: { ...set, profiles: [...set.profiles, { name: free, overrides: { ...overrides } }] }, name: free };
  }

  /** Renames a profile, also where the game starts with it. Null when the name is empty or taken. */
  static rename(set: QualityProfileSet, from: string, to: string): QualityProfileSet | null {
    const name = to.trim();
    if (!name || set.profiles.some((p) => p.name === name)) return null;
    const follow = (start: string | null) => (start === from ? name : start);
    return { profiles: set.profiles.map((p) => (p.name === from ? { ...p, name } : p)), desktop: follow(set.desktop), mobile: follow(set.mobile) };
  }

  /** Takes a profile out; a game that started with it starts with the scenes as they are. */
  static remove(set: QualityProfileSet, name: string): QualityProfileSet {
    const follow = (start: string | null) => (start === name ? null : start);
    return { profiles: set.profiles.filter((p) => p.name !== name), desktop: follow(set.desktop), mobile: follow(set.mobile) };
  }

  /** Gives a profile other overrides. */
  static change(set: QualityProfileSet, name: string, overrides: QualityOverrides): QualityProfileSet {
    return { ...set, profiles: set.profiles.map((p) => (p.name === name ? { ...p, overrides: PreviewQuality.clean(overrides) } : p)) };
  }
}
