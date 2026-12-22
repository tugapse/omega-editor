import { MenuPlacement } from 'src/editor/shell/popup-menu/menu-placement';

describe('MenuPlacement.place', () => {
  const screen = { width: 1000, height: 600 };
  const size = { width: 200, height: 300 };

  it('opens at the point, moved in from the edges', () => {
    expect(MenuPlacement.place(MenuPlacement.atPoint(100, 100), size, screen)).toEqual({ left: 100, top: 100, maxHeight: 592 });
    expect(MenuPlacement.place(MenuPlacement.atPoint(990, 590), size, screen)).toEqual({ left: 796, top: 296, maxHeight: 592 });
  });

  it('opens under its button, and never over it', () => {
    const anchor = { left: 40, right: 90, top: 0, bottom: 30, side: 'below' as const };
    expect(MenuPlacement.place(anchor, { width: 200, height: 900 }, screen)).toEqual({ left: 40, top: 30, maxHeight: 566 });
  });

  it('opens a submenu beside its row, on the other side without room', () => {
    const row = { left: 300, right: 500, top: 100, bottom: 120, side: 'beside' as const };
    expect(MenuPlacement.place(row, size, screen).left).toBe(500);
    expect(MenuPlacement.place({ ...row, left: 700, right: 900 }, size, screen).left).toBe(500);
  });

  it('shows a menu taller than the screen from the top', () => {
    expect(MenuPlacement.place(MenuPlacement.atPoint(10, 400), { width: 200, height: 2000 }, screen)).toEqual({ left: 10, top: 4, maxHeight: 592 });
  });
});
