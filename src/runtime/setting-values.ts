/** The smallest and biggest value of a setting. */
export type SettingLimits = readonly [min: number, max: number];

/** Reads settings from saved data, whatever it holds. */
export class SettingValues {
  static record(data: unknown): Record<string, unknown> {
    return (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  }

  /** A number within its limits; the default when it is not one. */
  static number(value: unknown, fallback: number, [min, max]: SettingLimits): number {
    return typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback;
  }

  static flag(value: unknown, fallback: boolean): boolean {
    return typeof value === 'boolean' ? value : fallback;
  }

  /** Three numbers, each within the limits. */
  static triple(value: unknown, fallback: Triple, limits: SettingLimits): Triple {
    const read = (i: number) => SettingValues.number(Array.isArray(value) ? value[i] : undefined, fallback[i], limits);
    return [read(0), read(1), read(2)];
  }
}

export type Triple = [number, number, number];
