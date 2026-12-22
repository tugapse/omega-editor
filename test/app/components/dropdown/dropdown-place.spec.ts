import { listShift } from 'src/app/components/dropdown/dropdown-place';

describe('listShift', () => {
  const win = { width: 1000, height: 800 };
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, right: left + width, bottom: top + height, height });

  it('puts the list under its button, wherever it was drawn', () => {
    expect(listShift(box(10, 100, 150, 150), box(10, 80, 150, 20), win)).toEqual({ x: 0, y: 0 });
    expect(listShift(box(10, 900, 150, 150), box(10, 80, 150, 20), win)).toEqual({ x: 0, y: -800 });
  });

  it('opens above its button when there is no room below', () => {
    const shift = listShift(box(10, 760, 150, 150), box(10, 740, 150, 20), win);
    expect(760 + shift.y + 150).toBe(740);
  });

  it('stays inside when there is room neither above nor below', () => {
    const shift = listShift(box(10, 60, 150, 790), box(10, 40, 150, 20), win);
    expect(60 + shift.y).toBeGreaterThanOrEqual(4);
  });

  it('moves left from the right edge', () => {
    expect(listShift(box(900, 100, 150, 150), box(900, 80, 150, 20), win).x).toBe(1000 - 4 - 1050);
  });
});
