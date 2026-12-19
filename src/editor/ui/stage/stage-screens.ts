import { UiPoint } from 'omega-game-engine';

export interface StageScreen {
  id: string;
  /** A catalog key of `editor.ui_stage`. */
  labelKey: string;
  /** Null: the size the canvas was made for. */
  size: UiPoint | null;
}

/** The screens the interface can be seen on while it is edited (CSS px). */
export const STAGE_SCREENS: readonly StageScreen[] = [
  { id: 'reference', labelKey: 'label.screen_reference', size: null },
  { id: 'full-hd', labelKey: 'label.screen_full_hd', size: { x: 1920, y: 1080 } },
  { id: 'wide', labelKey: 'label.screen_wide', size: { x: 2560, y: 1080 } },
  { id: 'tablet', labelKey: 'label.screen_tablet', size: { x: 1024, y: 768 } },
  { id: 'phone', labelKey: 'label.screen_phone', size: { x: 390, y: 844 } },
  { id: 'phone-side', labelKey: 'label.screen_phone_side', size: { x: 844, y: 390 } },
];
