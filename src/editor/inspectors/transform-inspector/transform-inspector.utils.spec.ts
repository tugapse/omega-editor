import { formatAxisValue } from './transform-inspector.utils';

/**
 * @description Tests the formatAxisValue utility function to ensure correct rounding,
 * trailing zero removal, handling of negative zero, and adherence to custom precision.
 * @file transform-inspector.utils.spec.ts
 */
describe('formatAxisValue', () => {
  /**
   * @description Tests that long floating-point numbers are correctly rounded to three decimal places.
   */
  it('rounds long floats to three decimals', () => {
    expect(formatAxisValue(-363.80194091796875)).toBe('-363.802');
  });

  /**
   * @description Tests that trailing zeros are correctly dropped from the formatted string.
   */
  it('drops trailing zeros', () => {
    expect(formatAxisValue(1)).toBe('1');
    expect(formatAxisValue(2.5)).toBe('2.5');
  });

  /**
   * @description Tests that negative zero values are correctly represented as '0'.
   */
  it('never shows negative zero', () => {
    expect(formatAxisValue(-0.0001)).toBe('0');
  });

  /**
   * @description Tests that the function correctly honors and applies a custom precision level.
   * @param {number} value The numeric value to format.
   * @param {number} precision The desired number of decimal places.
   */
  it('honours a custom precision', () => {
    expect(formatAxisValue(1.23456, 1)).toBe('1.2');
  });
});