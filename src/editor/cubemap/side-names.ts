/** @fileoverview What each side of a cubemap is called: its name and the world axis it is towards. */
import { CUBEMAP_SIDES, CubemapSide, CubemapSideInfo } from 'omega-game-engine';
import { tr } from './cubemap.i18n';

/** "Front (−Z)". */
export function sideName(id: CubemapSide): string {
  const { axis } = CUBEMAP_SIDES.find((s) => s.id === id)!;
  return `${tr(`side.${id}`)} (${axis.replace('-', '\u2212')})`;
}

/** The side a direction of the world goes through. */
export function sideTowards(direction: readonly number[]): CubemapSideInfo {
  const along = (s: CubemapSideInfo) => s.forward.reduce((sum, n, i) => sum + n * direction[i]!, 0);
  return CUBEMAP_SIDES.reduce((best, s) => (along(s) > along(best) ? s : best));
}
