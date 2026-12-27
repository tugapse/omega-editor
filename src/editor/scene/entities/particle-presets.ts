import {
  Color, LitMaterial, ParticleBlending, ParticleDefaults, ParticleFacing, ParticleKind, ParticleMoment, ParticleSettings, ParticleShapeType, ParticleSorting, ParticleSpace, ParticleSystemBehaviour, ParticleValues,
} from 'omega-game-engine';
import { ParticleMeshes } from './particle-meshes';

const { constant, range, curve } = ParticleValues;
type Shape = ParticleSettings['shape'];
type Forces = ParticleSettings['forces'];

/** An effect to start from. */
export interface ParticlePreset {
  /** Its name and description are label.<key> and label.<key>_description of the scene tree's catalog. */
  key: string;
  icon: string;
  set(p: ParticleSystemBehaviour): void;
  /** What its particles make, each in an entity under it. */
  others?: readonly { preset: SubPreset; when: ParticleMoment; count: number; speed?: number; color?: boolean }[];
}

/** A part of an effect. Its name is label.<key> too. */
export type SubPreset = Pick<ParticlePreset, 'key' | 'set'>;

const shape = (p: ParticleSystemBehaviour, set: Partial<Shape>) => void Object.assign(p.shape, set);
const forces = (p: ParticleSystemBehaviour, set: Partial<Forces>) => void Object.assign(p.forces, set);
/** The colours of a life: [when, red, green, blue, opacity] each. */
const colors = (p: ParticleSystemBehaviour, ...stops: [number, number, number, number, number][]) => {
  p.colorOverLife = { enabled: true, gradient: stops.flat() };
};
/** A wind that turns from place to place. */
const wind = (p: ParticleSystemBehaviour, strength: number, size: number) => {
  p.noise = { ...p.noise, enabled: true, strength, size };
};
/** All at once, one time. */
const burst = (p: ParticleSystemBehaviour, count: number) => {
  p.loop = false;
  p.duration = 1;
  p.emission = { rate: constant(0), perMetre: 0, bursts: [{ time: 0, count: constant(count), cycles: 1, interval: 0.5 }] };
};
/** Falls from a wide box over the scene. */
const weather = (p: ParticleSystemBehaviour, perSecond: number, seconds: number) => {
  p.prewarm = true;
  p.space = ParticleSpace.World;
  p.maxParticles = Math.ceil(perSecond * seconds * 1.1);
  p.emission.rate = constant(perSecond);
  p.start.life = constant(seconds);
  p.start.speed = constant(0);
  shape(p, { type: ParticleShapeType.Box, width: 20, height: 0.5, depth: 20 });
};
const model = (p: ParticleSystemBehaviour, primitive: number, material: Partial<Pick<LitMaterial, 'roughness' | 'metallic'>>) => {
  p.kind = ParticleKind.Model;
  p.useMeshData(ParticleMeshes.make(ParticleMeshes.all[primitive]));
  Object.assign(p.shader!.material as LitMaterial, material);
  for (const axis of ['X', 'Y', 'Z'] as const) {
    p.start[`turn${axis}`] = range(0, 360);
    p.start[`spin${axis}`] = range(-360, 360);
  }
};
const CUBE = 0, CYLINDER = 4;
/** A ribbon of light behind each. */
const streaks = (p: ParticleSystemBehaviour, life: number) => void Object.assign(p.trails, { enabled: true, life, additive: true, brightness: 2 });

/** Parts that only make what another system asks for. */
export const SUB_PRESETS = {
  burst: {
    key: 'particles_burst',
    set: (p) => {
      p.start.life = range(0.4, 0.8);
      p.start.speed = range(1, 2.5);
      p.start.size = range(0.04, 0.08);
      shape(p, { type: ParticleShapeType.Sphere, radius: 0.02 });
      forces(p, { gravity: 1 });
      colors(p, [0, 1, 1, 1, 1], [0.6, 1, 1, 1, 1], [1, 1, 1, 1, 0]);
    },
  },
  stars: {
    key: 'particles_burst',
    set: (p) => {
      p.blending = ParticleBlending.Additive;
      p.brightness = 3;
      p.space = ParticleSpace.World;
      p.maxParticles = 2000;
      p.start.life = range(0.9, 1.5);
      p.start.speed = range(4, 5);
      p.start.size = constant(0.1);
      shape(p, { type: ParticleShapeType.Sphere, radius: 0.05 });
      forces(p, { gravity: 0.4, drag: 1 });
      colors(p, [0, 1, 1, 1, 1], [0.5, 1, 1, 1, 1], [1, 1, 1, 1, 0]);
      streaks(p, 0.35);
    },
  },
} satisfies Record<string, SubPreset>;

export const PARTICLE_PRESETS: readonly ParticlePreset[] = [
  { key: 'particles', icon: 'fa-braille', set: () => {} },
  {
    key: 'particles_smoke', icon: 'fa-smog',
    set: (p) => {
      p.prewarm = true;
      p.start.life = range(3, 5);
      p.start.speed = range(0.6, 1);
      p.start.size = range(0.8, 1.4);
      p.start.color = new Color(0.8, 0.8, 0.83, 0.45);
      p.lit = true;
      p.softness = 0.6;
      wind(p, 0.5, 1.5);
      p.sizeOverLife = { enabled: true, size: curve([[0, 0.2], [1, 1]], 2) };
      colors(p, [0, 1, 1, 1, 0], [0.2, 1, 1, 1, 1], [1, 1, 1, 1, 0]);
    },
  },
  {
    key: 'particles_fire', icon: 'fa-fire',
    set: (p) => {
      p.prewarm = true;
      // Covers what is behind it: light added to a bright sky is only white.
      p.brightness = 1.4;
      p.emission.rate = constant(70);
      p.start.life = range(0.6, 1.2);
      p.start.speed = range(1, 2);
      p.start.size = range(0.4, 0.8);
      shape(p, { radius: 0.4 });
      p.softness = 0.3;
      wind(p, 0.6, 0.6);
      p.sizeOverLife = { enabled: true, size: curve([[0, 1], [1, 0.1]]) };
      colors(p, [0, 1, 0.75, 0.25, 0], [0.15, 1, 0.55, 0.12, 0.7], [0.6, 0.9, 0.2, 0.04, 0.5], [1, 0.4, 0.04, 0, 0]);
    },
  },
  {
    key: 'particles_sparks', icon: 'fa-star-of-life',
    set: (p) => {
      p.blending = ParticleBlending.Additive;
      p.brightness = 4;
      p.emission.rate = constant(150);
      p.start.life = range(0.8, 1.6);
      p.start.speed = range(4, 7);
      p.facing = ParticleFacing.Motion;
      p.stretch = 0.03;
      p.start.size = range(0.04, 0.09);
      p.start.color = new Color(1, 0.7, 0.3, 1);
      p.start.color2 = new Color(1, 0.35, 0.15, 1);
      p.start.twoColors = true;
      shape(p, { radius: 0.05, angle: 20 });
      forces(p, { gravity: 1 });
    },
  },
  {
    key: 'particles_explosion', icon: 'fa-burst',
    set: (p) => {
      burst(p, 120);
      p.brightness = 1.6;
      p.start.life = range(0.4, 1);
      p.start.speed = range(3, 9);
      p.start.size = range(0.4, 1.1);
      shape(p, { type: ParticleShapeType.Sphere, radius: 0.3 });
      forces(p, { drag: 4 });
      p.softness = 0.5;
      p.sizeOverLife = { enabled: true, size: curve([[0, 0.5], [0.2, 1], [1, 0]]) };
      colors(p, [0, 1, 0.8, 0.4, 1], [0.3, 1, 0.45, 0.08, 0.8], [1, 0.3, 0.06, 0.02, 0]);
    },
  },
  {
    key: 'particles_fireworks', icon: 'fa-explosion',
    set: (p) => {
      p.blending = ParticleBlending.Additive;
      p.brightness = 3;
      p.space = ParticleSpace.World;
      p.emission.rate = constant(0.8);
      // One goes up at once.
      p.emission.bursts = [{ time: 0, count: constant(1), cycles: 1, interval: 0.5 }];
      p.start.life = range(1.1, 1.5);
      p.start.speed = range(8, 10);
      p.start.size = constant(0.2);
      p.start.color = new Color(1, 0.45, 0.2, 1);
      p.start.color2 = new Color(0.3, 0.6, 1, 1);
      p.start.twoColors = true;
      shape(p, { angle: 10 });
      forces(p, { gravity: 0.3 });
      streaks(p, 0.5);
    },
    others: [{ preset: SUB_PRESETS.stars, when: ParticleMoment.Death, count: 90, speed: 0.2, color: true }],
  },
  {
    key: 'particles_dust', icon: 'fa-wind',
    set: (p) => {
      p.prewarm = true;
      p.duration = 8;
      p.emission.rate = constant(12);
      p.start.life = range(5, 9);
      p.start.speed = range(0.05, 0.2);
      p.start.size = range(0.02, 0.06);
      p.start.color = new Color(1, 0.95, 0.85, 0.6);
      shape(p, { type: ParticleShapeType.Box, width: 6, height: 3, depth: 6, randomness: 1 });
      wind(p, 0.25, 1.5);
      colors(p, [0, 1, 1, 1, 0], [0.3, 1, 1, 1, 1], [0.7, 1, 1, 1, 1], [1, 1, 1, 1, 0]);
    },
  },
  {
    key: 'particles_rain', icon: 'fa-cloud-rain',
    set: (p) => {
      weather(p, 900, 0.8);
      p.forces.push.y = -4;
      p.start.speed = constant(-9);
      p.facing = ParticleFacing.Motion;
      p.stretch = 0.035;
      p.start.size = constant(0.02);
      p.start.color = new Color(0.75, 0.85, 1, 0.45);
    },
  },
  {
    key: 'particles_snow', icon: 'fa-snowflake',
    set: (p) => {
      weather(p, 150, 7);
      p.start.speed = range(-1.6, -0.9);
      p.start.size = range(0.06, 0.14);
      shape(p, { randomness: 0.25 });
      wind(p, 0.6, 3);
      colors(p, [0, 1, 1, 1, 0], [0.1, 1, 1, 1, 1], [0.9, 1, 1, 1, 1], [1, 1, 1, 1, 0]);
    },
  },
  {
    key: 'particles_sparkles', icon: 'fa-wand-sparkles',
    set: (p) => {
      p.prewarm = true;
      p.blending = ParticleBlending.Additive;
      p.brightness = 3;
      p.emission.rate = constant(30);
      p.start.life = range(0.6, 1.4);
      p.start.speed = range(0.1, 0.4);
      p.start.size = range(0.08, 0.22);
      p.start.color = new Color(1, 0.85, 0.4, 1);
      p.start.color2 = new Color(0.6, 0.8, 1, 1);
      p.start.twoColors = true;
      shape(p, { type: ParticleShapeType.Sphere, radius: 0.8 });
      p.sizeOverLife = { enabled: true, size: curve([[0, 0], [0.5, 1], [1, 0]]) };
    },
  },
  {
    key: 'particles_debris', icon: 'fa-cubes-stacked',
    set: (p) => {
      burst(p, 50);
      model(p, CUBE, { roughness: 1 });
      p.start.life = range(1, 1.8);
      p.start.speed = range(3, 7);
      p.start.size = range(0.08, 0.3);
      p.start.color = new Color(0.5, 0.45, 0.4, 1);
      p.start.color2 = new Color(0.75, 0.7, 0.62, 1);
      p.start.twoColors = true;
      shape(p, { type: ParticleShapeType.Hemisphere, radius: 0.3 });
      forces(p, { gravity: 1 });
      // On the ground it is put on.
      Object.assign(p.collision, { enabled: true, bounce: 0.35, friction: 0.3 });
      p.sizeOverLife = { enabled: true, size: curve([[0, 1], [0.7, 1], [1, 0]]) };
    },
  },
  {
    key: 'particles_coins', icon: 'fa-coins',
    set: (p) => {
      model(p, CYLINDER, { roughness: 0.35, metallic: 0.6 });
      p.scale = { x: 1, y: 0.12, z: 1 };
      p.emission.rate = constant(20);
      p.start.life = constant(1.6);
      p.start.speed = range(5, 7);
      p.start.size = constant(0.35);
      p.start.color = new Color(1, 0.76, 0.25, 1);
      shape(p, { angle: 14 });
      forces(p, { gravity: 1 });
    },
  },
];

/** Gives systems an effect to start from. */
export class ParticlePresets {
  /** @param flat For a 2D project: all of it in the XY plane. */
  static apply(system: ParticleSystemBehaviour, preset: SubPreset, flat = false): void {
    Object.assign(system, ParticleDefaults.settings());
    preset.set(system);
    system.shape.flat = flat;
    if (!flat) return;
    // Everything is as far there, and 2D scenes may have no light.
    system.lit = false;
    system.softness = 0;
    system.sorting = ParticleSorting.NewestOnTop;
  }
}
