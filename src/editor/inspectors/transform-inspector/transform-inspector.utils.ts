/** The three transform rows, in the order the inspector shows them. */
export enum TransformRow {
  Position = 0,
  Rotation = 1,
  Scale = 2,
}

export const TRANSFORM_ROWS: readonly { row: TransformRow; labelKey: string }[] = [
  { row: TransformRow.Position, labelKey: 'title.position' },
  { row: TransformRow.Rotation, labelKey: 'title.rotation' },
  { row: TransformRow.Scale, labelKey: 'title.scale' },
];

export const AXES = ['x', 'y', 'z'] as const;

/**
 * A transform value as shown in a field: at most `decimals` decimals, no
 * trailing zeros and never "-0", so long floats fit the narrow fields.
 */
export function formatAxisValue(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return String(value);
  const rounded = Number(value.toFixed(decimals));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}
