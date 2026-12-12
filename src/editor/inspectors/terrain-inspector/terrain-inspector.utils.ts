import { cachedGroundTexture, GROUND_KINDS, GroundKind, PlantChannel } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

export const tr = scoped('editor.inspectors.terrain_inspector');

export type TerrainTab = 'sculpt' | 'paint' | 'layers' | 'plants' | 'caves' | 'chunks';

export const GROUND_NAMES: Record<GroundKind, string> = {
  get grass() { return tr('ground.grass'); },
  get dirt() { return tr('ground.dirt'); },
  get rock() { return tr('ground.rock'); },
  get snow() { return tr('ground.snow'); },
  get sand() { return tr('ground.sand'); },
  get gravel() { return tr('ground.gravel'); },
};

export function groundOptions(): { id: GroundKind; label: string }[] {
  return GROUND_KINDS.map((k) => ({ id: k, label: GROUND_NAMES[k] }));
}

export function hex(c: [number, number, number]): string {
  return '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
}

export function fromHex(h: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

export function plantChannelName(channel: PlantChannel): string {
  return {
    trees: tr('plant.trees'),
    grass: tr('ground.grass'),
    stones: tr('plant.stones'),
    rocks: tr('plant.outcrops'),
  }[channel];
}

export function renderGroundSwatch(kind: GroundKind): string {
  const t = cachedGroundTexture(kind, 64);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  c.getContext('2d')!.putImageData(
    new ImageData(new Uint8ClampedArray(t.albedo.map((v, k) => (k % 4 === 3 ? 255 : v))), 64, 64),
    0,
    0,
  );
  return `url(${c.toDataURL()})`;
}

export function downloadBlob(blob: Blob, name: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
