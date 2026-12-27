import { TestBed } from '@angular/core/testing';
import { Scene, SceneEntity, TerrainBehaviour, TerrainGrassBehaviour, TerrainGrid } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { EntityOpsService } from '@editor/scene/entities/entity-ops.service';
import { EntityEditsService } from '@editor/scene/history/entity-edits.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { TerrainFactory } from '@editor/terrain/creation/terrain-factory';
import { TerrainStrokesService } from '@editor/terrain/history/terrain-strokes.service';
import { testProviders } from '../../../testing/test-providers';

// The browser of the tests may have no WebGL: nothing here is drawn.
const gl = document.createElement('canvas').getContext('webgl2') ?? (new Proxy({}, { get: () => () => null }) as WebGL2RenderingContext);

describe('TerrainStrokesService', () => {
  let strokes: TerrainStrokesService, edits: EntityEditsService, history: SceneHistoryService, editor: EditorService;
  let scene: Scene, entity: SceneEntity, terrain: TerrainBehaviour;

  const ground = () => new TerrainGrid({ size: 32, resolution: 16, heightRange: [-50, 50], splatResolution: 64 });
  const place = (made: SceneEntity) => {
    entity = made;
    terrain = made.getBehaviour(TerrainBehaviour)!;
    scene.objects.push(made);
    made.scene = scene;
    editor.onSceneUpdated.emit(scene);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    strokes = TestBed.inject(TerrainStrokesService);
    edits = TestBed.inject(EntityEditsService);
    history = TestBed.inject(SceneHistoryService);
    editor = TestBed.inject(EditorService);
    scene = new Scene();
    Object.defineProperty(editor, 'scene', { value: scene, configurable: true });
    Object.defineProperty(editor, 'gl', { value: gl, configurable: true });
    spyOn(editor, 'requestCanvasResize');
    spyOn(TestBed.inject(SceneTreeMenuService), 'selectedEntities').and.callFake(() => [entity]);
    strokes.start();
    edits.start();
    const grid = ground();
    grid.add(0, 0);
    grid.add(1, 0);
    place(TerrainFactory.createEntity(gl, 'Hills', grid));
  });
  afterEach(() => {
    edits.stop();
    strokes.stop();
  });

  /** A press, what it does, and the release. */
  const gesture = (what: () => void) => {
    window.dispatchEvent(new Event('pointerdown'));
    what();
    window.dispatchEvent(new Event('pointerup'));
    editor.sceneEdited.emit();
    edits.settle();
  };
  const stroke = (height: number) => {
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) { terrain.history.save(c); c.heights.fill(height); }
    terrain.endStroke();
  };
  const height = () => terrain.grid.heightAt(3, 3);

  it('strokes and settings come back in the order they were made', async () => {
    const { layers } = terrain.material, [first] = layers, { tiling } = first;
    gesture(() => stroke(5));
    gesture(() => { first.tiling = tiling + 3; terrain.material.changed(); });
    gesture(() => stroke(9));
    expect(history.last!.label).toContain('Hills');
    await history.undo();
    expect([height(), terrain.material.layers[0].tiling]).toEqual([5, tiling + 3]);
    await history.undo();
    expect([height(), terrain.material.layers[0].tiling]).toEqual([5, tiling]);
    await history.undo();
    expect(height()).toBe(0);
    expect(history.canUndo()).toBeFalse();
    for (let i = 0; i < 3; i++) await history.redo();
    expect([height(), terrain.material.layers[0].tiling]).toEqual([9, tiling + 3]);
  });

  it('layers, collisions and relief are set back, on the same terrain', async () => {
    const count = terrain.material.layers.length, { version } = terrain.material;
    gesture(() => { terrain.material.layers.pop(); terrain.material.changed(true); });
    gesture(() => (terrain.relief = { seed: 4 } as unknown as TerrainBehaviour['relief']));
    gesture(() => (terrain.colliders = false));
    for (let i = 0; i < 3; i++) await history.undo();
    expect([terrain.material.layers.length, terrain.relief, terrain.colliders]).toEqual([count, null, true]);
    expect(terrain.material.version).toBeGreaterThan(version);
    expect(entity.getBehaviour(TerrainBehaviour)).toBe(terrain);
  });

  it('chunks added, deleted and given a biome', async () => {
    gesture(() => stroke(6));
    gesture(() => terrain.addChunk(2, 0));
    gesture(() => terrain.removeChunk(0, 0));
    gesture(() => terrain.setChunkBiome(1, 0, 2));
    const cells = () => terrain.grid.all().map((c) => `${c.cx}:${c.biome}`).sort();
    expect(cells()).toEqual(['1:2', '2:-1']);
    await history.undo();
    expect(cells()).toEqual(['1:-1', '2:-1']);
    await history.undo();
    expect([cells(), height()] as unknown[]).toEqual([['0:-1', '1:-1', '2:-1'], 6]);
    await history.undo();
    expect(cells()).toEqual(['0:-1', '1:-1']);
    await history.undo();
    expect(height()).toBe(0);
  });

  it('ground replaced by a heightmap, with the strokes and caves it had before', async () => {
    gesture(() => stroke(6));
    gesture(() => terrain.addCave({ nodes: [{ x: 8, y: 0, z: 8, r: 2 }], edges: [] }));
    const was = terrain.grid, now = ground();
    now.add(0, 0, 20);
    gesture(() => TerrainFactory.rebuild(terrain, now));
    expect([height(), terrain.caves.length]).toEqual([20, 0]);
    await history.undo();
    expect([height(), terrain.grid.count, terrain.caves.length]).toEqual([6, 2, 1]);
    expect(terrain.grid).toBe(was);
    await history.undo();
    expect(terrain.caves.length).toBe(0);
    await history.undo();
    expect(height()).toBe(0);
    for (let i = 0; i < 3; i++) await history.redo();
    expect([height(), terrain.grid.count]).toEqual([20, 1]);
  });

  it('what grows on it, added and changed', async () => {
    gesture(() => entity.addBehaviour(new TerrainGrassBehaviour(gl)));
    const grass = entity.getBehaviour(TerrainGrassBehaviour)!, { density } = grass;
    gesture(() => (grass.density = density + 1));
    await history.undo();
    expect(entity.getBehaviour(TerrainGrassBehaviour)!.density).toBe(density);
    await history.undo();
    expect(entity.getBehaviour(TerrainGrassBehaviour)).toBeFalsy();
  });

  it('a stroke made by dropping the terrain is one step with the move', async () => {
    gesture(() => {
      entity.transform.setLocalPosition(7, 0, 0);
      stroke(2);
    });
    await history.undo();
    expect([entity.transform.localPosition[0], height()]).toEqual([0, 0]);
    expect(history.canUndo()).toBeFalse();
    await history.redo();
    expect([entity.transform.localPosition[0], height()]).toEqual([7, 2]);
  });

  it('a stroke given up leaves no step, and one going on is not cut into', async () => {
    gesture(() => stroke(5));
    terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) { terrain.history.save(c); c.heights.fill(8); }
    expect(await history.undo()).toBeNull();
    terrain.cancelStroke();
    expect(height()).toBe(5);
    await history.undo();
    expect(height()).toBe(0);
  });

  it('a terrain deleted and brought back still undoes its strokes', async () => {
    gesture(() => stroke(5));
    const layers = terrain.material.layers.length;
    gesture(() => { terrain.material.layers.pop(); terrain.material.changed(true); });
    const old = terrain;
    await TestBed.inject(EntityOpsService).remove([entity], 'Delete');
    expect(scene.objects.some((e) => e.getBehaviour(TerrainBehaviour))).toBeFalse();
    await history.undo();
    entity = scene.getEntitieByUuid(entity.uuid)!;
    terrain = entity.getBehaviour(TerrainBehaviour)!;
    expect(terrain).not.toBe(old);
    expect(height()).toBe(5);
    await history.undo();
    expect(terrain.material.layers.length).toBe(layers);
    expect(entity.getBehaviour(TerrainBehaviour)).toBe(terrain);
    await history.undo();
    expect(height()).toBe(0);
  });
});
