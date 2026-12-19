import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { SkyboxRenderer } from 'omega-game-engine';
import { NgTemplateOutlet } from '@angular/common';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { PanoramaSlot } from './panorama-slot/panorama-slot';
import { SKY_FIELDS, SKY_SECTIONS, SkyColor, SkyField, SkyFields, SkyNumber, SkySection } from './sky-fields';
import { SKY_PRESETS, SkyPreset, SkyPresets } from './sky-presets';
import { SkyMode, SkyPlace, SkyTarget } from './sky-target';

const tr = scoped('editor.inspectors.sky_inspector');

/** The inspector of the sky: where its colours come from, and its sun, moon, clouds and stars, also the ones a day cycle sets. */
@Component({
  selector: 'editor-sky-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective, ColorFieldDirective, NgTemplateOutlet, PanoramaSlot],
  templateUrl: './sky-inspector.html',
  styleUrls: ['../water-inspector/water-inspector.scss', './sky-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SkyInspector {
  protected readonly tr = tr;
  protected readonly fields = SkyFields;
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

  get skyFields(): SkyField[] {
    return SkyFields.of(SKY_FIELDS, this.target, this.mode);
  }

  /** The sections with something to set. */
  get sections(): SkySection[] {
    return SKY_SECTIONS.filter((s) => s.shows || this.fieldsOf(s).length);
  }

  /** The sun of an atmosphere is the scene's light: only a day cycle can hide it. */
  canHide(section: SkySection): boolean {
    return !!section.shows && !(section.title === 'title.sun' && this.mode === 'atmosphere' && !this.target.sun);
  }

  fieldsOf(section: SkySection): SkyField[] {
    const hidden = this.canHide(section) && !this.target.get(section.shows!);
    return hidden ? [] : SkyFields.of(section.fields, this.target, this.mode);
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

  setNumber(field: SkyNumber, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) this.target.set(field.at, value);
  }

  setColor(field: SkyColor, event: Event): void {
    SkyFields.setHex(this.target, field, (event.target as HTMLInputElement).value);
  }

  toggle(place: SkyPlace): void {
    this.target.set(place, !this.target.get(place));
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
