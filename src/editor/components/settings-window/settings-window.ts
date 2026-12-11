import { NgTemplateOutlet } from '@angular/common';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DEFAULT_VIEWPORT_CAMERA, ViewportCameraSettings } from '@editor/interfaces/editor-settings';
import { WindowService } from '@editor/services/window.service';
import { openEngineQualityWindow } from '../engine-quality-window/engine-quality-window';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.settings_window');

type Section = 'viewportCamera';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './settings-window.scss',
})
export class SettingsWindow {
  protected readonly tr = tr;

  section: Section = 'viewportCamera';

  readonly sections: { id: Section; label: string; icon: string }[] = [
    { id: 'viewportCamera', label: tr('section.viewport_camera'), icon: 'fa-video' },
  ];

  readonly lensFields: NumberField[] = [
    { key: 'fieldOfView', label: tr('label.field_of_view'), hint: tr('hint.field_of_view'), min: 20, max: 120, step: 1, unit: '°' },
    { key: 'nearPlane', label: tr('label.near_plane'), hint: tr('hint.near_plane'), min: 0.01, max: 10, step: 0.01, unit: 'm' },
    { key: 'farPlane', label: tr('label.far_plane'), hint: tr('hint.far_plane'), min: 100, max: 20000, step: 100, unit: 'm' },
  ];

  readonly moveFields: NumberField[] = [
    { key: 'moveSpeed', label: tr('label.move_speed'), hint: tr('hint.move_speed'), min: 1, max: 500, step: 1, unit: 'm/s' },
    { key: 'boostMultiplier', label: tr('label.shift_boost'), hint: tr('hint.shift_boost'), min: 1, max: 20, step: 0.5, unit: '×' },
    { key: 'rotationSpeed', label: tr('label.look_sensitivity'), hint: tr('hint.look_sensitivity'), min: 0.5, max: 20, step: 0.5 },
    { key: 'scrollSpeed', label: tr('label.wheel_speed'), hint: tr('hint.wheel_speed'), min: 0, max: 10, step: 0.1 },
    { key: 'moveDampening', label: tr('label.move_smoothing'), hint: tr('hint.move_smoothing'), min: 0.01, max: 1, step: 0.01 },
    { key: 'rotationDampening', label: tr('label.look_smoothing'), hint: tr('hint.look_smoothing'), min: 0.01, max: 1, step: 0.01 },
  ];

  readonly buttons = [
    { value: 0, label: tr('button.left') },
    { value: 1, label: tr('button.middle') },
    { value: 2, label: tr('button.right') },
  ];

  constructor(private settingsService: EditorSettingsService, private windows: WindowService) {}

  /** The viewport's quality has its own window now. */
  openEngineQuality(): void {
    openEngineQualityWindow(this.windows);
  }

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

  resetCamera(): void {
    Object.assign(this.camera, DEFAULT_VIEWPORT_CAMERA);
    this.settingsService.apply();
  }
}
