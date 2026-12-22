import { TilePalette } from 'src/editor/inspectors/tilemap-inspector/tile-palette';

describe('TilePalette', () => {
  it('places one tile of the picture in its box', () => {
    const style = TilePalette.style('u', 4, 2, 6);
    expect(style['background-size']).toBe('400% 200%');
    expect(style['background-position']).toBe(`${(2 / 3) * 100}% 100%`);
    expect(TilePalette.style('u', 1, 1, 0)['background-position']).toBe('0% 0%');
  });

  it('lists at most MAX_TILES tiles', () => {
    expect(TilePalette.count(8, 8)).toBe(64);
    expect(TilePalette.count(100, 100)).toBe(TilePalette.MAX_TILES);
  });
});
