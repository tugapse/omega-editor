import { TestBed } from '@angular/core/testing';
import { vec3 } from 'gl-matrix';
import { Camera, ParticleShapeType, ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';
import { SceneRaycast } from '@editor/assets/explorer/scene-raycast';
import { FrontPlacement } from '@editor/scene/entities/front-placement';
import { ParticleEntities } from '@editor/scene/entities/particle-entities';
import { PARTICLE_PRESETS } from '@editor/scene/entities/particle-presets';
import { ParticleBar } from '@editor/viewport/particles/particle-bar/particle-bar';
import { ParticlePreviewService } from '@editor/viewport/particles/particle-preview.service';
import { ParticleIcons } from '@editor/viewport/scene-editor/particle-icons';
import { SceneIcons } from '@editor/viewport/scene-editor/scene-icons';
import { testProviders } from '../../../testing/test-providers';

const gl = document.createElement('canvas').getContext('webgl2')!;
const make = (key: string) => {
  const entity = ParticleEntities.create(gl, key, PARTICLE_PRESETS.find((p) => p.key === key)!, false);
  return { entity, system: entity.getBehaviour(ParticleSystemBehaviour)! };
};
const go = (preview: ParticlePreviewService, systems: ParticleSystemBehaviour[], seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) {
    preview.update(1 / 30);
    for (const s of systems) if (s.updatesInEditor) s.update(1 / 30);
  }
};

describe('ParticlePreviewService', () => {
  let preview: ParticlePreviewService;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ParticleBar], providers: testProviders });
    preview = TestBed.inject(ParticlePreviewService);
  });

  it('plays what is selected, and leaves the scene as it was', () => {
    const { entity, system } = make('particles_sparks'), before = JSON.stringify(entity.toJsonObject());
    preview.select(entity);
    go(preview, [system], 1);
    expect(system.count).toBeGreaterThan(50);
    expect(JSON.stringify(entity.toJsonObject())).toBe(before);
    preview.select(null);
    expect([system.count, system.updatesInEditor, preview.selected()]).toEqual([0, false, null]);
  });

  it('plays all the parts of an effect, whichever is selected, without starting again', () => {
    const fire = make('particles_fire'), smoke = make('particles_smoke'), other = new SceneEntity('Post');
    smoke.entity.transform.setParent(fire.entity.transform);
    preview.select(smoke.entity);
    expect([fire.system.previewing, smoke.system.previewing]).toEqual([true, true]);
    go(preview, [fire.system, smoke.system], 1);
    const { playTime } = fire.system;
    preview.select(fire.entity);
    expect(fire.system.playTime).toBe(playTime);
    expect(preview.count).toBe(fire.system.count + smoke.system.count);
    preview.select(other);
    expect(fire.system.previewing).toBeFalse();
  });

  it('shows a moment of the particles that others make', () => {
    const { entity, system } = make('particles_fireworks'), [stars] = entity.descendants().map((e) => e.getBehaviour(ParticleSystemBehaviour)!);
    system.seed = stars.seed = 4;
    preview.select(entity);
    preview.seek(3);
    const { count } = stars;
    expect(count).toBeGreaterThan(50);
    preview.seek(0.5);
    expect(stars.count).toBe(0);
    preview.seek(3);
    expect(stars.count).toBe(count);
    preview.setPlaying(true);
    go(preview, [system, stars], 3);
    expect(stars.count).toBeGreaterThan(50);
    preview.stop();
    expect([system.count, stars.count]).toEqual([0, 0]);
  });

  it('starts an effect again after it ends', () => {
    const { entity, system } = make('particles_explosion');
    preview.select(entity);
    go(preview, [system], 1.7);
    expect(system.count).toBe(0);
    go(preview, [system], 1);
    expect(system.count).toBeGreaterThan(0);
  });

  it('pauses, shows a moment and changes speed', () => {
    const { entity, system } = make('particles_sparks');
    preview.select(entity);
    preview.seek(1);
    expect([system.playTime.toFixed(2), preview.playing()]).toEqual(['1.00', false]);
    go(preview, [system], 1);
    expect(system.playTime.toFixed(2)).toBe('1.00');
    preview.setSpeed(0.5);
    preview.setPlaying(true);
    go(preview, [system], 1);
    expect(system.playTime).toBeCloseTo(1.5, 1);
    preview.setSpeed(1);
  });

  it('the bar shows the time and how many there are', () => {
    const { entity } = make('particles_sparks');
    preview.select(entity);
    preview.seek(1);
    const fixture = TestBed.createComponent(ParticleBar);
    fixture.detectChanges();
    TestBed.tick();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('1.0 s');
    expect(text).toContain(`${preview.count} of 1000`);
    fixture.nativeElement.querySelector('button').click();
    expect(preview.playing()).toBeTrue();
    fixture.destroy();
    preview.stop();
  });
});

describe('particles in the Scene view', () => {
  it('have an icon and the outline of their shape', () => {
    const { entity, system } = make('particles');
    entity.transform.setLocalPosition(5, 0, 0);
    entity.transform.updateMatrices();
    expect(SceneIcons.has(entity)).toBeTrue();
    for (const type of [1, 2, 3, 4, 5, 6]) for (const flat of [false, true]) {
      Object.assign(system.shape, { type, flat, radius: 1, width: 2 });
      const points = ParticleIcons.reach(entity).flatMap((l) => l.points);
      expect(Math.min(...points.map((p) => p[0]))).toBeLessThan(4.01);
      if (flat) expect(points.every((p) => Math.abs(p[2]) < 1e-4)).toBeTrue();
    }
    system.shape.type = ParticleShapeType.Point;
    expect(ParticleIcons.reach(entity)).toEqual([]);
  });

  it('nothing lands on a particle\'s mesh, and rain goes up in the sky', () => {
    const { entity } = make('particles_debris');
    expect(SceneRaycast.scene({ objects: [entity] }, vec3.fromValues(0, 0, 5), vec3.fromValues(0, 0, -1))).toBeNull();
    const camera = new Camera();
    camera.transform.setLocalPosition(0, 5, 0);
    camera.transform.lookAt([0, 0, 5]);
    camera.transform.updateMatrices();
    const height = (key: string) => {
      const { entity: e } = make(key);
      FrontPlacement.place(e, { objects: [] } as never, camera);
      return e.transform.worldPosition[1];
    };
    expect(height('particles_fire')).toBeCloseTo(0, 3);
    expect(height('particles_rain')).toBeCloseTo(8, 3);
  });
});
