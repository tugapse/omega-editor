/**
 * Where a window can be docked in the workspace. Three share their place with a
 * panel (scene tree, bottom panel, inspector), "center" with the scene, all as
 * tabs; "split" is a pane of its own beside the scene.
 */
export type DockZone = 'left' | 'right' | 'bottom' | 'center' | 'split';

export const DOCK_ZONES: readonly DockZone[] = ['left', 'split', 'center', 'bottom', 'right'];

/** The zones whose size the user sets. */
export type SizedZone = Exclude<DockZone, 'center'>;

export function isDockZone(value: unknown): value is DockZone {
  return DOCK_ZONES.includes(value as DockZone);
}
