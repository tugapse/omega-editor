import { NgTemplateOutlet } from '@angular/common';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DEFAULT_VIEWPORT_CAMERA, ViewportCameraSettings } from '@editor/core/editor-settings';
import { WindowService } from '@editor/shell/window/window.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { scoped } from '../../../i18n/i18n';
import { EngineQualityWindow } from '@editor/quality/engine-quality-window/engine-quality-window';
import { McpTokensSection } from './mcp-tokens-section/mcp-tokens-section';

const tr = scoped('editor.settings_window');

/**
 * Defines the possible sections available in the settings window.
 * @type {('viewportCamera'|string)}
 */
type Section = 'viewportCamera' | 'mcpTokens';
/**
 * A type utility to extract keys from ViewportCameraSettings that correspond to numeric values.
 * @type {Record<keyof ViewportCameraSettings, ViewportCameraSettings[keyof ViewportCameraSettings] extends number ? keyof ViewportCameraSettings : never>}
 */
type NumberKey = { [K in keyof ViewportCameraSettings]: ViewportCameraSettings[K] extends number ? K : never }[keyof ViewportCameraSettings];

/**
 * Interface describing a numeric configuration field, typically used for sliders and input boxes.
 */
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
 * @component
 */
@Component({
  selector: 'editor-settings-window',
  imports: [NgTemplateOutlet, McpTokensSection],
  templateUrl: './settings-window.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './settings-window.scss',
})
export class SettingsWindow {
  protected readonly tr = tr;

  /** The currently selected settings section. */
  section: Section = 'viewportCamera';

  /**
   * Defines the available sections for the settings window.
   * @type {Array<{id: Section, label: string, icon: string}>}
   */
  readonly sections: { id: Section; label: string; icon: string }[] = [
    { id: 'viewportCamera', label: tr('section.viewport_camera'), icon: 'fa-video' },
    { id: 'mcpTokens', label: tr('section.mcp_tokens'), icon: 'fa-key' },
  ];

  /**
   * Fields related to lens properties for the viewport camera.
   * @type {Array<NumberField>}
   */
  readonly lensFields: NumberField[] = [
    { key: 'fieldOfView', label: tr('label.field_of_view'), hint: tr('hint.field_of_view'), min: 20, max: 120, step: 1, unit: '°' },
    { key: 'nearPlane', label: tr('label.near_plane'), hint: tr('hint.near_plane'), min: 0.01, max: 10, step: 0.01, unit: 'm' },
    { key: 'farPlane', label: tr('label.far_plane'), hint: tr('hint.far_plane'), min: 100, max: 20000, step: 100, unit: 'm' },
  ];

  /**
   * Fields related to movement and rotation controls.
   * @type {Array<NumberField>}
   */
  readonly moveFields: NumberField[] = [
    { key: 'moveSpeed', label: tr('label.move_speed'), hint: tr('hint.move_speed'), min: 1, max: 500, step: 1, unit: 'm/s' },
    { key: 'boostMultiplier', label: tr('label.shift_boost'), hint: tr('hint.shift_boost'), min: 1, max: 20, step: 0.5, unit: '×' },
    { key: 'rotationSpeed', label: tr('label.look_sensitivity'), hint: tr('hint.look_sensitivity'), min: 0.5, max: 20, step: 0.5 },
    { key: 'scrollSpeed', label: tr('label.wheel_speed'), hint: tr('hint.wheel_speed'), min: 0, max: 10, step: 0.1 },
    { key: 'moveDampening', label: tr('label.move_smoothing'), hint: tr('hint.move_smoothing'), min: 0.01, max: 1, step: 0.01 },
    { key: 'rotationDampening', label: tr('label.look_smoothing'), hint: tr('hint.look_smoothing'), min: 0.01, max: 1, step: 0.01 },
  ];

  /**
   * Defines the available mouse buttons for configuration.
   * @type {Array<{value: number, label: string}>}
   */
  readonly buttons = [
    { value: 0, label: tr('button.left') },
    { value: 1, label: tr('button.middle') },
    { value: 2, label: tr('button.right') },
  ];

  /**
   * @param settingsService Service for managing editor settings.
   * @param windows Service for managing application windows.
   */
  constructor(private settingsService: EditorSettingsService, private windows: WindowService) {}

  /**
   * Opens the dedicated window for engine quality settings.
   */
  openEngineQuality(): void {
    EngineQualityWindow.open(this.windows);
  }

  /**
   * Gets the current viewport camera settings from the settings service.
   * @returns {ViewportCameraSettings} The current camera settings.
   */
  get camera(): ViewportCameraSettings {
    return this.settingsService.settings.viewportCamera;
  }

  /**
   * Retrieves the current value for a specific numeric field.
   * @param field The NumberField definition.
   * @returns {number} The current value of the field.
   */
  value(field: NumberField): number {
    return this.camera[field.key];
  }

  /**
   * Updates the value of a numeric field based on user input.
   * Clamps the value between min and max and applies the change globally.
   * @param field The NumberField definition being updated.
   * @param e The DOM event from the input element.
   */
  setNumber(field: NumberField, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;
    this.camera[field.key] = Math.min(Math.max(v, field.min), field.max);
    this.settingsService.apply();
  }

  /**
   * Updates the assigned button for either look or pan controls, ensuring the other control
   * adopts the value of the one being changed if they conflict.
   * @param key The key identifying which control is being updated ('lookButton' or 'panButton').
   * @param e The DOM event from the select element.
   */
  setButton(key: 'lookButton' | 'panButton', e: Event): void {
    const v = Number((e.target as HTMLSelectElement).value);
    const other = key === 'lookButton' ? 'panButton' : 'lookButton';
    // One button cannot do both: the other takes the button this one had.
    if (this.camera[other] === v) this.camera[other] = this.camera[key];
    this.camera[key] = v;
    this.settingsService.apply();
  }

  /**
   * Resets all viewport camera settings to their default values and applies the change.
   */
  resetCamera(): void {
    Object.assign(this.camera, DEFAULT_VIEWPORT_CAMERA);
    this.settingsService.apply();
  }
}