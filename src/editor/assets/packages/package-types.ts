import { AssetFormat } from '../explorer/asset-format';
import { AssetTypes } from '../explorer/asset-types';
import { FileEntry } from '../explorer/asset-paths';

/** Tells what a package holds in a few words. */
export class PackageTypes {
  /** How many files of each type, the most common first. */
  static count(files: readonly Pick<FileEntry, 'type'>[]): Record<string, number> {
    const counts = new Map<string, number>();
    files.forEach(({ type }) => counts.set(type, (counts.get(type) ?? 0) + 1));
    return Object.fromEntries([...counts].sort((a, b) => b[1] - a[1]));
  }

  /** "Image × 3 · Material × 1". */
  static summary(types: Readonly<Record<string, number>>): string {
    return Object.entries(types).map(([type, count]) => `${AssetTypes.label(type)} × ${count}`).join(' · ');
  }

  static size(bytes: number): string {
    return AssetFormat.bytes(bytes);
  }

  /** The icon of what one takes it for: its prefabs or scenes, else its most common type. */
  static icon(types: Readonly<Record<string, number>>): string {
    return AssetTypes.icon(['prefab', 'scene'].find((type) => types[type]) ?? Object.keys(types)[0] ?? 'raw');
  }
}
