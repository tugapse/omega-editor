import { NgTemplateOutlet } from '@angular/common';
import { Component } from '@angular/core';
import { DEFAULT_VIEWPORT_CAMERA, DEFAULT_VIEWPORT_QUALITY, ViewportCameraSettings, ViewportQualitySettings } from '@editor/interfaces/editor-settings';
import { EditorSettingsService } from '@editor/services/editor.settings';

type Section = 'viewportCamera' | 'viewportQuality';
type NumberKey = { [K in keyof ViewportCameraSettings]: ViewportCameraSettings[K] extends number ? K : never }[keyof ViewportCameraSettings];

/** One numeric option: a slider and a number box over the same value. */
interface NumberField {
  key: NumberKey;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

/**
 * The editor's settings, applied as they change and remembered in this
 * browser. Sections on the left; the viewport camera is the first.
 */
@Component({
  selector: 'editor-settings-window',
  imports: [NgTemplateOutlet],
  templateUrl: './settings-window.html',
  styleUrl: './settings-window.scss',
})
export class SettingsWindow {
  section: Section = 'viewportCamera';

  readonly sections: { id: Section; label: string; icon: string }[] = [
    { id: 'viewportCamera', label: 'Viewport Camera', icon: 'fa-video' },
    { id: 'viewportQuality', label: 'Viewport Quality', icon: 'fa-gauge-high' },
  ];

  readonly lensFields: NumberField[] = [
    { key: 'fieldOfView', label: 'Field of view', hint: 'Vertical angle the camera sees.', min: 20, max: 120, step: 1, unit: '°' },
    { key: 'nearPlane', label: 'Near plane', hint: 'Closer than this is not drawn. Raise it if far surfaces flicker.', min: 0.01, max: 10, step: 0.01, unit: 'm' },
    { key: 'farPlane', label: 'Far plane', hint: 'Further than this is not drawn.', min: 100, max: 20000, step: 100, unit: 'm' },
  ];

  readonly moveFields: NumberField[] = [
    { key: 'moveSpeed', label: 'Move speed', hint: 'Top speed with W A S D (Q E down and up).', min: 1, max: 500, step: 1, unit: 'm/s' },
    { key: 'boostMultiplier', label: 'Shift boost', hint: 'Speed multiplier while Shift is held.', min: 1, max: 20, step: 0.5, unit: '×' },
    { key: 'rotationSpeed', label: 'Look sensitivity', hint: 'How far the camera turns as the mouse moves.', min: 0.5, max: 20, step: 0.5 },
    { key: 'scrollSpeed', label: 'Wheel speed', hint: 'Forward and back with the mouse wheel.', min: 0, max: 10, step: 0.1 },
    { key: 'moveDampening', label: 'Move smoothing', hint: 'How soon movement stops (higher stops sooner).', min: 0.01, max: 1, step: 0.01 },
    { key: 'rotationDampening', label: 'Look smoothing', hint: 'How soon turning stops (higher stops sooner).', min: 0.01, max: 1, step: 0.01 },
  ];

  readonly buttons = [
    { value: 0, label: 'Left' },
    { value: 1, label: 'Middle' },
    { value: 2, label: 'Right' },
  ];

  constructor(private settingsService: EditorSettingsService) {}

  get camera(): ViewportCameraSettings {
    return this.settingsService.settings.viewportCamera;
  }

  value(field: NumberField): number {
    return this.camera[field.key];
  }

  setNumber(field: NumberField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.camera[field.key] = Math.min(Math.max(v, field.min), field.max);
    this.settingsService.apply();
  }

  setButton(key: 'lookButton' | 'panButton', e: Event): void {
    const v = Number((e.target as HTMLSelectElement).value);
    const other = key === 'lookButton' ? 'panButton' : 'lookButton';
    // One button cannot do both: the other takes the button this one had.
    if (this.camera[other] === v) this.camera[other] = this.camera[key];
    this.camera[key] = v;
    this.settingsService.apply();
  }

  get quality(): ViewportQualitySettings {
    return this.settingsService.settings.viewportQuality;
  }

  /** The viewport's resolution as a percentage (50 to 100). */
  setResolution(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.quality.renderScale = Math.min(Math.max(v, 50), 100) / 100;
    this.settingsService.apply();
  }

  /** Distance (m) of the terrains' full detail. */
  setTerrainDetail(e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.quality.terrainDetailDistance = Math.min(Math.max(v, 25), 1000);
    this.settingsService.apply();
  }

  toggleDynamicResolution(): void {
    this.quality.dynamicResolution = !this.quality.dynamicResolution;
    this.settingsService.apply();
  }

  resetQuality(): void {
    Object.assign(this.quality, DEFAULT_VIEWPORT_QUALITY);
    this.settingsService.apply();
  }

  resetCamera(): void {
    Object.assign(this.camera, DEFAULT_VIEWPORT_CAMERA);
    this.settingsService.apply();
  }
}
