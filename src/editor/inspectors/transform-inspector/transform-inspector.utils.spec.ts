import { formatAxisValue } from './transform-inspector.utils';

describe('formatAxisValue', () => {
  it('rounds long floats to three decimals', () => {
    expect(formatAxisValue(-363.80194091796875)).toBe('-363.802');
  });

  it('drops trailing zeros', () => {
    expect(formatAxisValue(1)).toBe('1');
    expect(formatAxisValue(2.5)).toBe('2.5');
  });

  it('never shows negative zero', () => {
    expect(formatAxisValue(-0.0001)).toBe('0');
  });

  it('honours a custom precision', () => {
    expect(formatAxisValue(1.23456, 1)).toBe('1.2');
  });
});
