import { LitMaterial, LitShader, MeshRendererBehaviour, RendererBehaviour, SortingLayers, SpriteRendererBehaviour, TextBehaviour, TilemapBehaviour } from 'omega-game-engine';
import { PickOrder } from 'src/editor/viewport/scene-editor/pick-order';

describe('pick order', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;
  const sprite = (layer: string, order: number) => Object.assign(new SpriteRendererBehaviour(gl), { sortingLayer: layer, orderInLayer: order });
  const tilemap = (layer: string) => Object.assign(new TilemapBehaviour(gl), { sortingLayer: layer });
  const names = (renderers: Record<string, RendererBehaviour | undefined>) =>
    PickOrder.of(Object.keys(renderers), (name) => renderers[name]).map((item) => item.entity);

  beforeEach(() => SortingLayers.set(['Background', 'Default', 'Foreground']));
  afterEach(() => SortingLayers.set([]));

  it('picks a sprite over the big tilemap under it, whatever comes first in the scene', () => {
    expect(names({ map: tilemap('Background'), hero: sprite('Default', 0) })).toEqual(['map', 'hero']);
    expect(names({ hero: sprite('Default', 0), map: tilemap('Background') })).toEqual(['map', 'hero']);
  });

  it('orders 2D by layer, then order in layer, and keeps the scene order on a tie', () => {
    expect(names({ a: sprite('Default', 5), b: sprite('Default', -2), c: sprite('Foreground', -9), d: sprite('Default', 5) }))
      .toEqual(['b', 'a', 'd', 'c']);
  });

  it('draws 3D first with the depth test, and leaves out what has no renderer', () => {
    const items = PickOrder.of(['hero', 'rock', 'empty'], (name) => ({ hero: sprite('Default', 0), rock: new MeshRendererBehaviour(gl) } as Record<string, RendererBehaviour>)[name]);
    expect(items.map((item) => [item.entity, item.id, item.flat])).toEqual([['rock', 2, false], ['hero', 1, true]]);
  });

  it('takes texts, which have no mesh, with the 3D ones', () => {
    const [item] = PickOrder.of(['sign'], () => new TextBehaviour(gl));
    expect([item.id, item.flat, item.alphaTest]).toEqual([1, false, false]);
  });

  it('lets clear pixels through on a mesh whose material is cut out', () => {
    const mesh = new MeshRendererBehaviour(gl), material = new LitMaterial();
    mesh.shader = new LitShader(gl, material);
    const alphaTest = () => PickOrder.of(['cloth'], () => mesh)[0].alphaTest;
    expect(alphaTest()).toBe(false);
    material.alphaCutoff = 0.5;
    expect(alphaTest()).toBe(true);
  });

  it('lets clear pixels through on sprites and tiles, not on solid meshes', () => {
    const items = PickOrder.of(['map', 'hero', 'rock'], (name) => ({ map: tilemap('Background'), hero: sprite('Default', 0), rock: new MeshRendererBehaviour(gl) } as Record<string, RendererBehaviour>)[name]);
    expect(items.map((item) => [item.entity, item.alphaTest])).toEqual([['rock', false], ['map', true], ['hero', true]]);
  });
});
