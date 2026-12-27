/** A short text for numbers kept on a node: "0.5", "(1, 0, 0)". */
export function formatValue(numbers: readonly number[]): string {
  const short = numbers.map((n) => String(Math.round(n * 1000) / 1000));
  return short.length === 1 ? short[0]! : short.length ? `(${short.join(', ')})` : '';
}
