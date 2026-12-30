import { HdrColorEdits, clampSdrColor, composeHdrColor, decomposeHdrColor } from 'src/editor/shared/hdr-color';

describe('hdr-color', () => {
  it('keeps standard 0..1 colours at intensity 1', () => {
    expect(decomposeHdrColor([0.2, 0.5, 1, 0.8])).toEqual({ base: [0.2, 0.5, 1], intensity: 1, alpha: 0.8 });
  });

  it('takes the intensity out of what is over 1, and puts it back', () => {
    const parts = decomposeHdrColor([0.5, 2, 4, 1]);
    expect(parts).toEqual({ base: [0.125, 0.5, 1], intensity: 4, alpha: 1 });
    expect(composeHdrColor(parts)).toEqual([0.5, 2, 4, 1]);
  });

  it('clamps HDR values back to 0..1 when leaving HDR mode', () => {
    expect(clampSdrColor([0.4, 2.5, 4, 1])).toEqual([0.4, 1, 1, 1]);
  });
});

describe('HdrColorEdits', () => {
  let edits: HdrColorEdits;

  beforeEach(() => (edits = new HdrColorEdits()));

  it('keeps the colour while an intensity is typed: through 0, an empty field and under 1', () => {
    let color = [1, 0.5, 0, 1];
    color = edits.withIntensity('c', color, '0')!;
    expect(color).toEqual([0, 0, 0, 1]);
    expect(edits.hex('c', color)).toBe('#ff8000');
    expect(edits.withIntensity('c', color, '')).toBeNull();
    color = edits.withIntensity('c', color, '0.5')!;
    expect(color).toEqual([0.5, 0.25, 0, 1]);
    expect(edits.intensity('c', color)).toBe(0.5);
    expect(edits.withIntensity('c', color, '3')).toEqual([3, 1.5, 0, 1]);
  });

  it('keeps the intensity while darker colours are picked, and the alpha', () => {
    let color = [4, 0, 0, 0.75];
    color = edits.withHex('c', color, '#330000');
    expect(edits.intensity('c', color)).toBe(4);
    expect(edits.hex('c', color)).toBe('#330000');
    color = edits.withHex('c', edits.withHex('c', color, '#000000'), '#00ff00');
    expect(color).toEqual([0, 4, 0, 0.75]);
  });

  it('forgets what was picked once the colour is another one, or another thing has the key', () => {
    const black = edits.withIntensity('c', [1, 0, 0, 1], '0')!;
    expect(edits.hex('c', [0, 1, 0, 1])).toBe('#00ff00');
    expect(edits.hex('other', black)).toBe('#000000');
    edits.clear();
    expect(edits.hex('c', black)).toBe('#000000');
  });
});
