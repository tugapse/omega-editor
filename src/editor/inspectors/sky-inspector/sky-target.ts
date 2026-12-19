import { Color, DirectionalLight, NumberRange, SkyboxRenderer, SkyboxShader, SunBehaviour } from 'omega-game-engine';

/** Where a setting is: in the sky's material, or in its sun, moon, clouds and stars, which a SunBehaviour of the scene has its own of. */
export interface SkyPlace {
  material?: string;
  /** 'group.name' in a SunBehaviour. */
  sun?: string;
  /** 'group.name' in the sky's shader, when there is no SunBehaviour. */
  shader?: string;
}

/** What the sky's colours come from. */
export type SkyMode = 'atmosphere' | 'colors' | 'picture';

type Group = Record<string, unknown>;

/** A sky and what sets it: reads and writes its settings wherever they are. */
export class SkyTarget {
  constructor(readonly sky: SkyboxRenderer) {}

  get shader(): SkyboxShader {
    return this.sky.shader as SkyboxShader;
  }

  /** The scene's day cycle, if it has one: it sets the sun, the moon, the clouds and the stars. */
  get sun(): SunBehaviour | undefined {
    for (const entity of this.sky.parent?.scene?.objects ?? []) {
      const sun = entity.getBehaviour(SunBehaviour);
      if (sun?.active) return sun;
    }
    return undefined;
  }

  /** The light the sun of an atmosphere follows when there is no day cycle. */
  get light(): DirectionalLight | undefined {
    return this.sky.parent?.scene?.lights.find((l) => l instanceof DirectionalLight && l.active) as DirectionalLight | undefined;
  }

  get mode(): SkyMode {
    const { material } = this.sky;
    return material.atmosphere ? 'atmosphere' : material.panorama ? 'picture' : 'colors';
  }

  /** Whether the setting exists for this sky. */
  has(place: SkyPlace): boolean {
    return !!this.find(place);
  }

  get(place: SkyPlace): unknown {
    const at = this.find(place), value = at?.group[at.key];
    return value instanceof NumberRange ? value.value : value;
  }

  set(place: SkyPlace, value: number | boolean): void {
    const at = this.find(place);
    if (!at) return;
    const now = at.group[at.key];
    if (now instanceof NumberRange) now.value = Number(value);
    else at.group[at.key] = value;
    this.apply();
  }

  setColor(place: SkyPlace, r: number, g: number, b: number): void {
    const color = this.get(place);
    if (color instanceof Color) color.set(r, g, b, 1);
    this.apply();
  }

  /** Shows what the day cycle has now, also while the game is stopped. */
  apply(): void {
    this.sun?.update(0);
  }

  private find(place: SkyPlace): { group: Group; key: string } | null {
    if (place.material) return { group: this.sky.material as unknown as Group, key: place.material };
    const sun = this.sun, path = sun ? place.sun : place.shader;
    if (!path) return null;
    const [group, key] = path.split('.');
    return { group: ((sun ?? this.shader) as unknown as Record<string, Group>)[group], key };
  }
}
