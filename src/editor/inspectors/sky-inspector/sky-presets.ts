import { Color, SunPath, Vector3 } from 'omega-game-engine';
import { SkyTarget } from './sky-target';

/** A sky to start from. */
export interface SkyPreset {
  label: string;
  icon: string;
  hour: number;
  turbidity: number;
  brightness: number;
  clouds: boolean;
  weather: number;
  thickness: number;
  cirrus: number;
  /** Strength of the sun's light when there is no day cycle to set it. */
  light: number;
}

export const SKY_PRESETS: readonly SkyPreset[] = [
  { label: 'option.clear', icon: 'fa-sun', hour: 11, turbidity: 2, brightness: 1, clouds: false, weather: 0.1, thickness: 1, cirrus: 0.2, light: 0.7 },
  { label: 'option.cloudy', icon: 'fa-cloud-sun', hour: 11, turbidity: 3, brightness: 1, clouds: true, weather: 0.5, thickness: 1, cirrus: 0.5, light: 0.6 },
  { label: 'option.storm', icon: 'fa-cloud-bolt', hour: 14, turbidity: 8, brightness: 0.6, clouds: true, weather: 0.95, thickness: 2.2, cirrus: 0.6, light: 0.25 },
  { label: 'option.sunset', icon: 'fa-mountain-sun', hour: 17.7, turbidity: 3.5, brightness: 1, clouds: true, weather: 0.35, thickness: 1, cirrus: 0.7, light: 0.5 },
  { label: 'option.night', icon: 'fa-moon', hour: 22, turbidity: 2, brightness: 1, clouds: true, weather: 0.2, thickness: 1, cirrus: 0.2, light: 0.1 },
];

/** The sine of the sun's height at noon, with no day cycle to tell it. */
const NOON = 0.725;

/** Gives a sky the settings of a preset. */
export class SkyPresets {
  static use(target: SkyTarget, preset: SkyPreset): void {
    const { material } = target.sky, { clouds } = target.shader;
    material.atmosphere = true;
    material.turbidity.value = preset.turbidity;
    material.skyBrightness.value = preset.brightness;
    const sun = target.sun;
    if (!sun) {
      Object.assign(clouds, { useClouds: preset.clouds, wheatherCondition: preset.weather, thickness: preset.thickness, cirrus: preset.cirrus });
      SkyPresets.placeLights(target, preset);
      return;
    }
    sun.dayCycleSettings.timeOfDay.value = preset.hour;
    sun.clouds.show = preset.clouds;
    sun.clouds.weather.value = preset.weather;
    sun.clouds.thickness.value = preset.thickness;
    sun.clouds.cirrus.value = preset.cirrus;
    sun.sun.show = sun.moon.show = sun.stars.show = true;
    target.apply();
  }

  /** Puts the scene's light where the sun is at that hour, from the side it came from, and the moon and the stars in the sky. */
  private static placeLights(target: SkyTarget, { hour, light: strength }: SkyPreset): void {
    const { shader, light } = target, [, up] = SunPath.sun(hour, NOON), [mx, my, mz] = SunPath.moon(hour, NOON, 0);
    const night = up < 0.2;
    shader.moon.useMoon = shader.stars.useStars = night;
    shader.moon.moonDirection.set(mx, my, mz);
    if (!light) return;
    const [x, , z] = light.direction, flat = Math.hypot(x, z), side = Math.sqrt(1 - up * up);
    const towards: [number, number, number] = flat > 1e-3 ? [(-x / flat) * side, up, (-z / flat) * side] : [side, up, 0];
    const at = light.transform.worldPosition, way = light.invertLightDirection ? 1 : -1;
    light.transform.lookAt(new Vector3(at[0] + towards[0] * way, at[1] + towards[1] * way, at[2] + towards[2] * way));
    const { color } = shader.placeSun(towards);
    light.color = new Color(color.r, color.g, color.b, strength);
  }
}
