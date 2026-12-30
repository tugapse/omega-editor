import { TestBed } from '@angular/core/testing';
import { DependencyManager, LitMaterial, ParticleDefaults, ParticleGround, ParticleKind, ParticleMoment, Scene, ParticleSystemBehaviour, ParticleValueMode, ParticleValues, SceneEntity } from 'omega-game-engine';
import { AnimatableFields } from '@editor/animation/model/animatable-fields';
import { EditorService } from '@editor/core/editor.service';
import { ParticleInspector } from '@editor/inspectors/particle-inspector/particle-inspector';
import { ParticleEntities } from '@editor/scene/entities/particle-entities';
import { ParticleMeshes } from '@editor/scene/entities/particle-meshes';
import { PARTICLE_PRESETS } from '@editor/scene/entities/particle-presets';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { testProviders } from '../../../testing/test-providers';

const gl = document.createElement('canvas').getContext('webgl2')!;

describe('ParticleInspector', () => {
  let entity: SceneEntity, system: ParticleSystemBehaviour, el: HTMLElement;
  let refresh: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ParticleInspector], providers: testProviders });
    entity = ParticleEntities.create(gl, 'Dots', PARTICLE_PRESETS[0], false);
    system = entity.getBehaviour(ParticleSystemBehaviour)!;
    const fixture = TestBed.createComponent(ParticleInspector);
    fixture.componentRef.setInput('system', system);
    refresh = () => fixture.detectChanges();
    refresh();
    el = fixture.nativeElement;
  });

  const missing = () => [el.textContent!, ...Array.from(el.querySelectorAll('[title]')).map((e) => (e as HTMLElement).title)].filter((t) => /\b(label|title|info|option|button)\.[a-z]/.test(t));

  it('shows every setting with a text from the catalog, for images and for models', () => {
    for (const kind of [ParticleKind.Image, ParticleKind.Model]) {
      system.kind = kind;
      system.start.twoColors = system.sizeOverLife.enabled = system.colorOverLife.enabled = true;
      system.emission.bursts = [{ time: 0, count: ParticleValues.constant(3), cycles: 2, interval: 1 }];
      for (const type of [0, 1, 2, 3, 4, 5, 6]) {
        system.shape.type = type;
        refresh();
        expect(missing()).toEqual([]);
      }
      system.textureUri = 'asset://sheet';
      system.frames.columns = 4;
      system.noise.enabled = true;
      system.variants = [{ mesh: '', weight: 1 }];
      system.collision.enabled = false;
      system.subEmitters = [ParticleMoment.Life, ParticleMoment.Bounce].map((when) => ({ ...ParticleDefaults.subEmitter(when ? 'Gone' : ''), when }));
      refresh();
      expect(missing()).toEqual([]);
      system.collision.enabled = system.trails.enabled = true;
      system.collision.ground = kind === ParticleKind.Image ? ParticleGround.Floor : ParticleGround.Colliders;
      for (const play of [0, 1, 2]) {
        Object.assign(system, { facing: play });
        system.frames.play = play;
        refresh();
        expect(missing()).toEqual([]);
      }
      system.textureUri = '';
    }
    expect(el.querySelector('editor-mesh-slot')).not.toBeNull();
    expect(el.querySelector('editor-material-settings')).not.toBeNull();
    expect(el.querySelector('editor-texture-slot[ng-reflect-project-only]')).toBeNull();
  });

  it('a number can be fixed, by chance or a curve, and the scene has changes', () => {
    const edited = jasmine.createSpy();
    TestBed.inject(EditorService).sceneEdited.subscribe(edited);
    const life = Array.from(el.querySelectorAll('editor-value-field')).find((f) => f.querySelector('.name')!.textContent === 'Life')!;
    const mode = life.querySelector('select')!;
    mode.value = String(ParticleValueMode.Range);
    mode.dispatchEvent(new Event('change'));
    refresh();
    expect(system.start.life.mode).toBe(ParticleValueMode.Range);
    const [least] = Array.from(life.querySelectorAll('input'));
    least.value = '1.5';
    least.dispatchEvent(new Event('change'));
    expect([system.start.life.min, system.start.life.value]).toEqual([1.5, 3]);
    least.value = '-4';
    least.dispatchEvent(new Event('change'));
    expect(system.start.life.min).toBe(0.02);
    expect(edited).toHaveBeenCalledTimes(3);
  });

  it('adds and removes bursts', () => {
    const button = (at: string) => el.querySelector<HTMLButtonElement>(`editor-burst-list ${at}`)!;
    button('.head button').click();
    refresh();
    expect(system.emission.bursts.length).toBe(1);
    button('.burst button').click();
    expect(system.emission.bursts.length).toBe(0);
  });

  it('models can be several, each so often', () => {
    system.kind = ParticleKind.Model;
    refresh();
    const button = (at: string) => el.querySelector<HTMLButtonElement>(`editor-variant-list ${at}`)!;
    button('.head button').click();
    refresh();
    expect(system.variants).toEqual([{ mesh: '', weight: 1 }]);
    const weight = el.querySelector<HTMLInputElement>('editor-variant-list input[type=number]')!;
    weight.value = '-2';
    weight.dispatchEvent(new Event('change'));
    expect(system.variants[0].weight).toBe(0);
    button('.variant button.action').click();
    expect(system.variants).toEqual([]);
  });

  it('a new row makes the system it asks, under this one, and a later one finds it', async () => {
    const editor = TestBed.inject(EditorService), scene = new Scene();
    spyOnProperty(editor, 'scene').and.returnValue(scene);
    spyOnProperty(editor, 'gl').and.returnValue(gl);
    scene.addEntity(entity);
    const add = el.querySelector<HTMLButtonElement>('editor-sub-emitter-list .head button')!;
    add.click();
    await new Promise((done) => setTimeout(done, 50));
    refresh();
    const [under] = entity.descendants(), burst = under.getBehaviour(ParticleSystemBehaviour)!;
    expect(system.subEmitters.map((r) => r.entity)).toEqual([under.name]);
    expect(scene.objects).toContain(under);
    expect([burst.isSubEmitter, system.isSubEmitter]).toEqual([true, false]);
    expect(TestBed.inject(SceneHistoryService).last).not.toBeNull();
    system.subEmitters = [];
    add.click();
    refresh();
    expect(system.subEmitters[0].entity).toBe(under.name);
    expect(entity.descendants().length).toBe(1);
    el.querySelector<HTMLButtonElement>('.sub-emitter button.action')!.click();
    expect(system.subEmitters).toEqual([]);
  });

  it('its numbers can be animated', () => {
    const names = AnimatableFields.of(entity).filter((f) => f.component === 'ParticleSystemBehaviour').map((f) => f.property);
    expect(names).toContain('emission.rate.value');
    expect(names).toContain('start.speed.value');
    expect(names).toContain('forces.gravity');
    expect(names).toContain('forces.push');
    expect(names.filter((n) => /curve|\.mode|preview/.test(n))).toEqual([]);
  });
});

describe('ParticlePresets', () => {
  // What is read back from a file is made by its name.
  beforeAll(() => new DependencyManager().registerDependencies());

  it('each makes particles, and is the same after it is saved', async () => {
    for (const preset of PARTICLE_PRESETS) {
      const system = ParticleEntities.create(gl, preset.key, preset, false).getBehaviour(ParticleSystemBehaviour)!;
      system.seek(0.5);
      expect(system.count).withContext(preset.key).toBeGreaterThan(preset.others ? 0 : 3);
      expect(system.count).withContext(preset.key).toBeLessThan(system.maxParticles);
      const json = JSON.parse(JSON.stringify(system.toJsonObject())), again = new ParticleSystemBehaviour(gl);
      again.fromJson(json);
      // The material reads its values after its textures.
      await new Promise((done) => setTimeout(done));
      const plain = (p: ParticleSystemBehaviour) => JSON.parse(JSON.stringify(p.toJsonObject(), (k, v) => (k === 'uuid' || k === 'mesh' ? undefined : v)));
      expect(plain(again)).withContext(preset.key).toEqual(plain(system));
      expect(again.mesh.meshData.vertices.length).toBe(system.mesh.meshData.vertices.length);
    }
  });

  it('need no light nor depth in a 2D project', () => {
    const smoke = PARTICLE_PRESETS.find((p) => p.key === 'particles_smoke')!;
    const [deep, flat] = [false, true].map((f) => ParticleEntities.create(gl, 'x', smoke, f).getBehaviour(ParticleSystemBehaviour)!);
    expect([deep.lit, flat.lit, flat.softness]).toEqual([true, false, 0]);
  });

  it('are flat in a 2D project', () => {
    for (const preset of PARTICLE_PRESETS) expect(ParticleEntities.create(gl, 'x', preset, true).getBehaviour(ParticleSystemBehaviour)!.shape.flat).toBeTrue();
  });

  it('the models are a metre across, about their middle, and gold is gold', () => {
    for (const primitive of ParticleMeshes.all) {
      const { vertices } = ParticleMeshes.make(primitive);
      const across = [0, 1, 2].map((i) => Math.max(...vertices.map((v) => v[i])) - Math.min(...vertices.map((v) => v[i])));
      expect(Math.max(...across)).withContext(primitive.name).toBeCloseTo(1, 4);
      expect(Math.max(...vertices.map((v) => v[1])) + Math.min(...vertices.map((v) => v[1]))).toBeCloseTo(0, 4);
    }
    const coins = ParticleEntities.create(gl, 'c', PARTICLE_PRESETS.find((p) => p.key === 'particles_coins')!, false).getBehaviour(ParticleSystemBehaviour)!;
    expect(coins.kind).toBe(ParticleKind.Model);
    expect((coins.shader!.material as LitMaterial).metallic).toBe(0.6);
  });
});
