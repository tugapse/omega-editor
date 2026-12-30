import { TerrainGuideService } from 'src/editor/terrain/guide/terrain-guide.service';

describe('The guide of the terrains', () => {
  const material = { guide: false };
  const scene = { objects: [{ getBehaviour: () => null }, { getBehaviour: () => ({ material }) }] } as never;
  const remembered = () => { const s = new TerrainGuideService(); s.open('one'); return s; };

  afterEach(() => localStorage.removeItem('omg_terrain_guide:one'));

  it('shows in the Scene view and never in the game', () => {
    const guide = new TerrainGuideService();
    guide.set(true);
    guide.apply(scene, true);
    expect(material.guide).toBeTrue();
    guide.apply(scene, false);
    expect(material.guide).toBeFalse();
    expect(guide.hasTerrain()).toBeTrue();
    guide.apply({ objects: [] } as never, true);
    expect(guide.hasTerrain()).toBeFalse();
  });

  it('is remembered for its scene alone', () => {
    const guide = remembered();
    expect(guide.on()).toBeFalse();
    guide.set(true);
    expect(remembered().on()).toBeTrue();
    guide.open('two');
    expect(guide.on()).toBeFalse();
    guide.open('one');
    guide.set(false);
    expect(remembered().on()).toBeFalse();
  });
});
