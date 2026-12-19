import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { SkyboxRenderer } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { SettingField, SettingFields } from '../settings/setting-fields';
import { SettingRow } from '../settings/setting-row/setting-row';
import { PanoramaSlot } from './panorama-slot/panorama-slot';
import { SKY_FIELDS, SKY_SECTIONS, SkySection } from './sky-fields';
import { SKY_PRESETS, SkyPreset, SkyPresets } from './sky-presets';
import { SkyMode, SkyTarget } from './sky-target';

const tr = scoped('editor.inspectors.sky_inspector');

/** The inspector of the sky: where its colours come from, and how its sun, moon, clouds and stars look. Where they are is the day cycle's. */
@Component({
  selector: 'editor-sky-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective, SettingRow, PanoramaSlot],
  templateUrl: './sky-inspector.html',
  styleUrls: ['../water-inspector/water-inspector.scss', './sky-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SkyInspector {
  protected readonly tr = tr;
  protected readonly sections = SKY_SECTIONS;
  protected readonly presets = SKY_PRESETS;
  protected readonly modes: { value: SkyMode; label: string }[] = [
    { value: 'atmosphere', label: 'option.atmosphere' },
    { value: 'colors', label: 'option.colors' },
    { value: 'picture', label: 'option.picture' },
  ];
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);

  protected target!: SkyTarget;
  /** A picture was asked for and none is chosen yet. */
  private _waitsForPicture = false;
  /** The picture a sky had before it was given another kind. */
  private _picture = '';

  @Input({ required: true }) set sky(sky: SkyboxRenderer) {
    this.target = new SkyTarget(sky);
    this._waitsForPicture = false;
    this._picture = sky.material.panorama;
  }
  get sky(): SkyboxRenderer {
    return this.target.sky;
  }

  get mode(): SkyMode {
    return this._waitsForPicture && this.target.mode === 'colors' ? 'picture' : this.target.mode;
  }

  /** A day cycle sets the horizon of a sky of colours. */
  get skyFields(): SettingField[] {
    return SettingFields.of(SKY_FIELDS, this.target, this.mode).filter((f) => f.at !== 'material.horizonColor' || !this.target.sun);
  }

  /** The sun of an atmosphere is the scene's light: only a day cycle can hide it. */
  canHide(section: SkySection): boolean {
    return !(section.title === 'title.sun' && this.mode === 'atmosphere' && !this.target.sun);
  }

  fieldsOf(section: SkySection): SettingField[] {
    const hidden = this.canHide(section) && !this.target.get(section.shows);
    return hidden ? [] : SettingFields.of(section.fields, this.target, this.mode);
  }

  setMode(event: Event): void {
    const mode = (event.target as HTMLSelectElement).value as SkyMode, { material } = this.sky;
    this._picture = material.panorama || this._picture;
    material.atmosphere = mode === 'atmosphere';
    material.panorama = mode === 'picture' ? this._picture : '';
    this._waitsForPicture = mode === 'picture';
    this.target.apply();
  }

  setPicture(uri: string): void {
    this._picture = this.sky.material.panorama = uri;
    this._waitsForPicture = true;
  }

  usePreset(preset: SkyPreset): void {
    this._picture = this.sky.material.panorama || this._picture;
    SkyPresets.use(this.target, preset);
  }

  remove(): void {
    this.confirmation
      .confirm({
        title: tr('button.remove'),
        message: tr('question.remove'),
        confirmText: tr('button.remove'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.sky.parent?.removeBehaviour(this.sky);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }
}
