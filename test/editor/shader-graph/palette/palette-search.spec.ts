import { NodeRegistry } from 'src/editor/shader-graph/nodes/node-registry';
import { searchNodes } from 'src/editor/shader-graph/palette/palette-search';
import { BUILT_IN } from 'src/i18n/built-in';

const found = (query: string) => searchNodes(NodeRegistry.all(), query).map((d) => d.type);

describe('Palette search', () => {
  it('finds nodes by other words for them', () => {
    expect(found('tint')).toContain('texture.tinted');
    expect(found('tint')).toContain('color.blend');
    expect(found('voronoi')).toContain('effect.cells_3d');
    expect(found('cubemap')).toEqual(['texture.panorama']);
  });

  it('puts names before other words, and those before descriptions', () => {
    const all = found('blend');
    expect(all.slice(0, 2).sort()).toEqual(['color.blend', 'texture.normal_blend']);
    expect(all.indexOf('math.lerp')).toBeGreaterThan(all.indexOf('texture.normal_blend'));
  });

  it('needs every word, in any order, whatever the accents and capitals', () => {
    expect(found('COLOUR texture')[0]).toBe('texture.tinted');
    expect(found('cólour')).toEqual(found('colour'));
    expect(found('colour zzz')).toEqual([]);
  });

  it('every node that says it has other words has them', () => {
    const missing = NodeRegistry.all().filter((d) => d.keywords)
      .map((d) => `editor.shader_graph.${d.labelKey.replace(/^node\./, 'keywords.')}`).filter((k) => !BUILT_IN[k]);
    expect(missing).toEqual([]);
  });
});
