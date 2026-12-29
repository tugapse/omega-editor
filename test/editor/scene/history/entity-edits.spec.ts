import { TestBed } from '@angular/core/testing';
import {
  BuiltinTextures, Camera, ClassType, Color, DependencyManager, DirectionalLight, EntityBehaviour, LitMaterial, LitShader, MeshRendererBehaviour, ObjectInstanciator, ParticleBlending, ParticleSystemBehaviour, PointLight, RendererBehaviour, Scene, SceneEntity, ScriptBehaviour, SpatialIndexMode, Texture,
} from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { ParticleEntities } from '@editor/scene/entities/particle-entities';
import { PARTICLE_PRESETS } from '@editor/scene/entities/particle-presets';
import { RendererDefaults } from '@editor/scene/entities/renderer-defaults';
import { EntityEditsService } from '@editor/scene/history/entity-edits.service';
import { EntityRestorer } from '@editor/scene/history/entity-restorer';
import { EntityState, EntityStates } from '@editor/scene/history/entity-state';
import { LivePatch } from '@editor/scene/history/live-patch';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { testProviders } from '../../../testing/test-providers';

const gl = document.createElement('canvas').getContext('webgl2')!;
const press = () => window.dispatchEvent(new Event('pointerdown')), release = () => window.dispatchEvent(new Event('pointerup'));

describe('EntityStates and EntityRestorer', () => {
  // Not left to a test that happens to run before.
  beforeAll(() => new DependencyManager().registerDependencies());

  it('every behaviour reads the same twice, and is made anew as it was', () => {
    const kinds = ObjectInstanciator.getMetadata([ClassType.EntityBehaviour, ClassType.RenderBehaviour]).filter((k) => k.name !== 'TerrainChunkRenderer');
    const wrong: string[] = [];
    let tried = 0;
    for (const { name } of kinds) {
      const scene = new Scene(), entity = new SceneEntity(name);
      const behaviour = ObjectInstanciator.instanciateObjectFromJsonData<EntityBehaviour>(name, [gl]);
      // Registered so, but of the whole scene.
      if (!(behaviour instanceof EntityBehaviour)) continue;
      RendererDefaults.prepare(behaviour, gl);
      // What the others are made from: a scene could not load it either.
      if (behaviour instanceof RendererBehaviour && !behaviour.shader) continue;
      entity.addBehaviour(behaviour);
      scene.objects.push(entity);
      entity.scene = scene;
      const before = EntityStates.of(entity);
      if (!EntityStates.same(before, EntityStates.of(entity))) wrong.push(`${name}: reads differently`);
      entity.removeBehaviour(behaviour);
      try {
        new EntityRestorer(gl, scene).restore(entity, before);
      } catch (error) {
        wrong.push(`${name}: ${error}`);
        continue;
      }
      const after = EntityStates.of(entity);
      if (!EntityStates.same(before, after)) wrong.push(`${name}: ${difference(before, after)}`);
      tried++;
    }
    expect(wrong).toEqual([]);
    expect(tried).toBeGreaterThan(25);
  });

  const difference = (a: EntityState, b: EntityState) => {
    const [x, y] = [a, b].map((s) => s.behaviours[0]?.look ?? 'none');
    let i = 0;
    while (x[i] === y[i] && i < x.length) i++;
    return `${x.slice(Math.max(i - 40, 0), i + 40)} | ${y.slice(Math.max(i - 40, 0), i + 40)}`;
  };

  it('sets what changed on the same behaviour, and puts back one that was taken out in its place', () => {
    const entity = ParticleEntities.create(gl, 'smoke', PARTICLE_PRESETS.find((p) => p.key === 'particles_smoke')!, false), scene = new Scene();
    scene.objects.push(entity);
    const system = entity.getBehaviour(ParticleSystemBehaviour)!, before = EntityStates.of(entity), restorer = new EntityRestorer(gl, scene);
    system.forces.gravity = 3;
    system.start.color.r = 0.123;
    system.blending = ParticleBlending.Additive;
    system.emission.bursts.push({ ...{ time: 1, cycles: 1, interval: 0 }, count: system.start.life });
    expect(restorer.restore(entity, before)).toBeFalse();
    expect(entity.getBehaviour(ParticleSystemBehaviour)).toBe(system);
    expect(EntityStates.same(EntityStates.of(entity), before)).toBeTrue();
    entity.removeBehaviour(system);
    expect(restorer.restore(entity, before)).toBeTrue();
    expect(EntityStates.same(EntityStates.of(entity), before)).toBeTrue();
  });

  it('a material that was drawn for the first time has not changed', () => {
    const entity = new SceneEntity('Box'), renderer = new MeshRendererBehaviour(gl), material = new LitMaterial();
    renderer.shader = new LitShader(gl, material);
    entity.addBehaviour(renderer);
    const before = EntityStates.of(entity), given = (url: string) => ({ toJsonObject: () => ({ url }) }) as unknown as Texture;
    material.normalTex = given(BuiltinTextures.normal);
    material.aoTex = given(BuiltinTextures.white);
    expect(EntityStates.same(EntityStates.of(entity), before)).toBeTrue();
    material.aoTex = given(BuiltinTextures.black);
    expect(EntityStates.same(EntityStates.of(entity), before)).toBeFalse();
  });

  it('a script gets every kind of field back, and stays the same one', () => {
    class Patrol extends ScriptBehaviour {
      speed = 1; title = 'a'; loud = false; tint = new Color(1, 0, 0, 1); stops = [1, 2]; rows = [{ n: 1 }];
    }
    const entity = new SceneEntity('Guard'), script = new Patrol(), scene = new Scene();
    entity.addBehaviour(script);
    scene.objects.push(entity);
    const before = EntityStates.of(entity);
    script.speed = 5; script.title = 'b'; script.loud = true; script.tint.g = 0.5; script.stops.push(3); script.rows[0].n = 7; script.active = false;
    new EntityRestorer(gl, scene).restore(entity, before);
    expect(entity.behaviours).toEqual([script]);
    expect([script.speed, script.title, script.loud, script.tint.g, script.stops, script.rows, script.active] as unknown[]).toEqual([1, 'a', false, 0, [1, 2], [{ n: 1 }], true]);
  });

  it('a camera seen in another view has not changed', () => {
    const camera = new Camera(), before = EntityStates.of(camera);
    camera.aspectRatio = 3.21;
    expect(EntityStates.same(EntityStates.of(camera), before)).toBeTrue();
    camera.fieldOfView += 5;
    expect(EntityStates.same(EntityStates.of(camera), before)).toBeFalse();
  });

  it('puts back lights and what the scene is drawn with', () => {
    const scene = new Scene();
    for (const entity of [new DirectionalLight('Sun'), new PointLight('Lamp'), scene as unknown as SceneEntity]) {
      const before = EntityStates.of(entity);
      if (entity === (scene as unknown as SceneEntity)) {
        scene.sceneFog.enabled = !scene.sceneFog.enabled;
        scene.renderPipeline.settings.shadowsEnabled = !scene.renderPipeline.settings.shadowsEnabled;
        scene.renderPipeline.settings.exposure.value = 4;
        scene.clearColor = new Color(0.1, 0.2, 0.3, 1);
        scene.physics.ownGravity = true;
        scene.physics.gravity.y = -1;
        scene.spatialIndex.mode = SpatialIndexMode.Octree;
      } else (entity as DirectionalLight).color = new Color(0.1, 0.2, 0.3, 4);
      expect(EntityStates.same(EntityStates.of(entity), before)).withContext(entity.name).toBeFalse();
      new EntityRestorer(gl, scene).restore(entity, before);
      expect(EntityStates.same(EntityStates.of(entity), before)).withContext(entity.name).toBeTrue();
    }
  });
});

describe('LivePatch', () => {
  it('leaves files and what it does not know to be made anew', () => {
    expect(LivePatch.apply({ textureUri: 'a' }, { textureUri: 'a' }, { textureUri: 'b' })).toBeFalse();
    expect(LivePatch.apply({ seen: 1 }, { hidden: 1 }, { hidden: 2 })).toBeFalse();
    const live = { list: [1, 2], deep: { n: 1 } }, { deep } = live;
    expect(LivePatch.apply(live, { list: [1, 2], deep: { n: 1 } }, { list: [3], deep: { n: 2 } })).toBeTrue();
    expect(live).toEqual({ list: [3], deep: { n: 2 } });
    expect(typeof deep).toBe('object');
  });
});

describe('EntityEditsService', () => {
  let edits: EntityEditsService, history: SceneHistoryService, editor: EditorService, entity: SceneEntity;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    edits = TestBed.inject(EntityEditsService);
    history = TestBed.inject(SceneHistoryService);
    editor = TestBed.inject(EditorService);
    const scene = new Scene();
    entity = new SceneEntity('Box');
    scene.objects.push(entity);
    Object.defineProperty(editor, 'scene', { value: scene, configurable: true });
    Object.defineProperty(editor, 'gl', { value: gl, configurable: true });
    spyOn(editor, 'requestCanvasResize');
    spyOn(TestBed.inject(SceneTreeMenuService), 'selectedEntities').and.returnValue([entity]);
    edits.start();
    jasmine.clock().install();
  });
  afterEach(() => {
    jasmine.clock().uninstall();
    edits.stop();
  });

  const x = () => entity.transform.localPosition[0];
  const drag = (to: number) => {
    press();
    for (let i = 1; i <= 4; i++) entity.transform.setLocalPosition((to * i) / 4, 0, 0);
    release();
    editor.sceneEdited.emit();
    jasmine.clock().tick(1000);
  };

  it('a drag is one step, undone and done again', async () => {
    drag(4);
    drag(8);
    expect(history.last?.label).toContain('Box');
    await history.undo();
    expect(x()).toBe(4);
    await history.undo();
    expect(x()).toBe(0);
    expect(history.canUndo()).toBeFalse();
    await history.redo();
    await history.redo();
    expect(x()).toBe(8);
  });

  it('a click records nothing, and undoing right away does not lose the last change', async () => {
    press();
    release();
    jasmine.clock().tick(1000);
    expect(history.canUndo()).toBeFalse();
    press();
    entity.transform.setLocalPosition(3, 0, 0);
    release();
    await history.undo();
    expect(x()).toBe(0);
  });

  it('the scene picked by itself has steps too', async () => {
    const { scene } = editor, was = scene.sceneFog.enabled;
    TestBed.inject(SceneTreeService).onEntitySelected.emit(scene as unknown as SceneEntity);
    press();
    scene.sceneFog.enabled = !was;
    release();
    jasmine.clock().tick(1000);
    expect(history.canUndo()).toBeTrue();
    await history.undo();
    expect(scene.sceneFog.enabled).toBe(was);
  });

  it('what records its own step is not recorded twice', () => {
    press();
    entity.name = 'Crate';
    history.record({ label: 'rename', undo: () => {}, redo: () => {} });
    release();
    jasmine.clock().tick(1000);
    expect(history.last?.label).toBe('rename');
  });

  it('typing a number is one step, and the next number another', async () => {
    const field = document.createElement('input');
    document.body.append(field);
    field.focus();
    const type = (value: number) => {
      field.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
      entity.transform.setLocalPosition(value, 0, 0);
      field.dispatchEvent(new Event('input', { bubbles: true }));
      jasmine.clock().tick(900);
    };
    type(1);
    type(12);
    field.dispatchEvent(new Event('change', { bubbles: true }));
    jasmine.clock().tick(1000);
    type(5);
    field.remove();
    await history.undo();
    expect(x()).toBe(12);
    await history.undo();
    expect(x()).toBe(0);
  });
});
