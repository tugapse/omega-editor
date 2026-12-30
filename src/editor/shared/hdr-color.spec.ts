import { clampSdrColor, decomposeHdrColor, withHdrHex, withHdrIntensity } from './hdr-color';

describe('hdr-color', () => {
  it('keeps standard 0..1 colours at intensity 1', () => {
    const parts = decomposeHdrColor([0.2, 0.5, 1, 0.8]);
    expect(parts.intensity).toBe(1);
    expect(parts.alpha).toBe(0.8);
    expect(parts.hex).toBe('#3380ff');
  });

  it('extracts intensity above 1 and normalises the base hex', () => {
    const parts = decomposeHdrColor([0.4, 2, 4, 1]);
    expect(parts.intensity).toBe(4);
    expect(parts.hex).toBe('#1a80ff');
  });

  it('preserves intensity and alpha when picking a new hex', () => {
    const next = withHdrHex([0, 2, 4, 0.75], '#ff8000');
    expect(next[0]).toBeCloseTo(4, 2);
    expect(next[1]).toBeCloseTo(2.008, 2);
    expect(next[2]).toBeCloseTo(0, 2);
    expect(next[3]).toBe(0.75);
  });

  it('scales the base colour when changing intensity', () => {
    const brighter = withHdrIntensity([0.2, 0.5, 1, 1], 3.5);
    expect(brighter[0]).toBeCloseTo(0.7, 3);
    expect(brighter[1]).toBeCloseTo(1.75, 3);
    expect(brighter[2]).toBeCloseTo(3.5, 3);

    const adjusted = withHdrIntensity(brighter, 2);
    expect(adjusted[0]).toBeCloseTo(0.4, 3);
    expect(adjusted[1]).toBeCloseTo(1, 3);
    expect(adjusted[2]).toBeCloseTo(2, 3);
  });

  it('clamps HDR values back to 0..1 when leaving HDR mode', () => {
    expect(clampSdrColor([0.4, 2.5, 4, 1])).toEqual([0.4, 1, 1, 1]);
  });
});
