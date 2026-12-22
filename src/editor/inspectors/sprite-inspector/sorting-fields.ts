import { SortingLayers } from 'omega-game-engine';
import { amount, choice, SettingField } from '../settings/setting-fields';

/** The sorting layer and order fields every 2D renderer has. Layer names are the project's, not translated. */
export const SORTING_FIELDS: readonly SettingField[] = [
  choice('sorting_layer', 'sortingLayer', () => SortingLayers.names.map((name) => ({ value: name, text: name })), { hint: 'info.sorting_layer' }),
  amount('order_in_layer', 'orderInLayer', '', 1, undefined, { hint: 'info.order_in_layer' }),
];
