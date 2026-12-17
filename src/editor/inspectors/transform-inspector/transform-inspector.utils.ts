/** The three transform rows, in the order the inspector shows them. */
export enum TransformRow {
  Position = 0,
  Rotation = 1,
  Scale = 2,
}

/**
 * Defines the structure for transform rows displayed in the inspector.
 * @property {TransformRow} row - The specific transform row this entry represents.
 * @property {string} labelKey - The key used to look up the display label for this row.
 */
export const TRANSFORM_ROWS: readonly { row: TransformRow; labelKey: string }[] = [
  { row: TransformRow.Position, labelKey: 'title.position' },
  { row: TransformRow.Rotation, labelKey: 'title.rotation' },
  { row: TransformRow.Scale, labelKey: 'title.scale' },
];

/**
 * Defines the standard axes used for transformations.
 * @type {readonly ['x', 'y', 'z']}
 */
export const AXES = ['x', 'y', 'z'] as const;

/** How the transform's numbers show. */
export class AxisValue {
  /**
   * A transform value as shown in a field: at most `decimals` decimals, no
   * trailing zeros and never "-0", so long floats fit the narrow fields.
   * @param {number} value - The numeric value to format.
   * @param {number} [decimals=3] - The maximum number of decimal places to display.
   * @returns {string} The formatted string representation of the value.
   */
  static format(value: number, decimals = 3): string {
    if (!Number.isFinite(value)) return String(value);
    const rounded = Number(value.toFixed(decimals));
    return Object.is(rounded, -0) ? '0' : String(rounded);
  }
}

