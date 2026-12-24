import { DockAreas, DockGuides } from 'src/editor/shell/docking/dock-guides';

describe('DockGuides', () => {
  const areas: DockAreas = {
    workspace: { x: 0, y: 50, width: 1600, height: 900 },
    main: { x: 250, y: 50, width: 1000, height: 660 },
    sizes: { left: 250, right: 340, bottom: 240, split: 560 },
  };

  it('has one guide per zone, apart from each other', () => {
    const guides = DockGuides.of(areas);
    expect(guides.map((g) => g.zone).sort()).toEqual(['bottom', 'center', 'left', 'right', 'split']);
    for (const g of guides) expect(DockGuides.zoneAt(guides, g.x + g.width / 2, g.y + g.height / 2)).toBe(g.zone);
    expect(DockGuides.zoneAt(guides, 400, 120)).toBeNull();
  });

  it('shows what a zone would take', () => {
    expect(DockGuides.preview(areas, 'right')).toEqual({ x: 1260, y: 50, width: 340, height: 900 });
    expect(DockGuides.preview(areas, 'split')).toEqual({ x: 690, y: 50, width: 560, height: 660 });
    expect(DockGuides.preview(areas, 'bottom')).toEqual({ x: 250, y: 710, width: 1000, height: 240 });
  });
});
