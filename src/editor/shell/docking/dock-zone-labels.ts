import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { scoped } from '../../../i18n/i18n';
import { DOCK_ZONES, DockZone } from './dock-zones';

const tr = scoped('editor.docking');

/** Where each zone is in its icon: an SVG path in a 16 × 16 box. */
export const DOCK_ZONE_ICONS: Record<DockZone, string> = {
  left: 'M2 3h4v10H2z',
  right: 'M10 3h4v10h-4z',
  bottom: 'M2 9h12v4H2z',
  center: 'M2 3h12v10H2z',
  split: 'M8 3h6v10H8z',
};

const LABELS: Record<DockZone, () => string> = {
  left: () => tr('menu.dock_left'),
  split: () => tr('menu.dock_split'),
  center: () => tr('menu.dock_center'),
  bottom: () => tr('menu.dock_bottom'),
  right: () => tr('menu.dock_right'),
};

/** A menu row for each zone a window can be docked in. */
export function dockMenu(dock: (zone: DockZone) => void): MenuNode[] {
  return DOCK_ZONES.map((zone) => ({ id: `dock-${zone}`, label: LABELS[zone](), run: () => dock(zone) }));
}
