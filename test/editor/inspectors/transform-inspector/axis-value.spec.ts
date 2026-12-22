import { AxisValue } from 'src/editor/inspectors/transform-inspector/axis-value';

/**
 * @description Tests the AxisValue.format utility function to ensure correct rounding,
 * trailing zero removal, handling of negative zero, and adherence to custom precision.
 * @file transform-inspector.utils.spec.ts
 */
describe('AxisValue.format', () => {
  /**
   * @description Tests that long floating-point numbers are correctly rounded to three decimal places.
   */
  it('rounds long floats to three decimals', () => {
    expect(AxisValue.format(-363.80194091796875)).toBe('-363.802');
  });

  /**
   * @description Tests that trailing zeros are correctly dropped from the formatted string.
   */
  it('drops trailing zeros', () => {
    expect(AxisValue.format(1)).toBe('1');
    expect(AxisValue.format(2.5)).toBe('2.5');
  });

  /**
   * @description Tests that negative zero values are correctly represented as '0'.
   */
  it('never shows negative zero', () => {
    expect(AxisValue.format(-0.0001)).toBe('0');
  });

  /**
   * @description Tests that the function correctly honors and applies a custom precision level.
   * @param {number} value The numeric value to format.
   * @param {number} precision The desired number of decimal places.
   */
  it('honours a custom precision', () => {
    expect(AxisValue.format(1.23456, 1)).toBe('1.2');
  });
});