import {
  Component,
  ChangeDetectionStrategy,
  Input,
  Output,
  EventEmitter,
  HostListener,
  signal,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { SynthPreset } from '@editor/models/synth.types';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.sound_designer');

@Component({
  selector: 'app-sound-designer',
  standalone: true,
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="designer-modal-backdrop" (click)="close.emit()">
      <div class="designer-modal-content" (click)="$event.stopPropagation()">
        <div class="designer-header">
          <h3 class="designer-title">{{ title }}</h3>
          <button type="button" (click)="close.emit()" class="btn-close" [attr.aria-label]="tr('button.close')">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="designer-body">
          <div class="designer-section">
            <h4 class="section-title">{{ tr('section.generator_timing') }}</h4>

            <div class="form-group">
              <label class="form-label" for="sd-name">{{ tr('label.name') }}</label>
              <input id="sd-name" type="text" [value]="designerDraft().name" (input)="updateDraft('name', $event)" class="text-input">
            </div>

            <div class="form-group">
              <span class="form-label">{{ tr('label.waveform') }}</span>
              <div class="segmented-control">
                @for (type of waveforms; track type) {
                  <button type="button" (click)="updateDraftValue('waveform', type)" class="segmented-btn" [class.active]="designerDraft().waveform === type">
                    {{ type }}
                  </button>
                }
              </div>
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-freq">{{ tr('label.frequency') }}</label>
                <span class="value-display">{{ tr('value.frequency', { frequency: designerDraft().frequency }) }}</span>
              </div>
              <input id="sd-freq" type="range" min="20" max="2000" [value]="designerDraft().frequency" (input)="updateDraftNumber('frequency', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-cutoff">{{ tr('label.filter_cutoff') }}</label>
                <span class="value-display">{{ tr('value.cutoff', { cutoff: designerDraft().cutoff }) }}</span>
              </div>
              <input id="sd-cutoff" type="range" min="40" max="12000" [value]="designerDraft().cutoff" (input)="updateDraftNumber('cutoff', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-duration">{{ tr('label.duration') }}</label>
                <span class="value-display">{{ tr('value.duration', { duration: designerDraft().duration }) }}</span>
              </div>
              <input id="sd-duration" type="range" min="0.05" max="4.0" step="0.05" [value]="designerDraft().duration" (input)="updateDraftNumber('duration', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-glide">{{ tr('label.glide_portamento') }}</label>
                <span class="value-display">{{ tr('value.glide_time', { glideTime: designerDraft().glideTime }) }}</span>
              </div>
              <input id="sd-glide" type="range" min="0" max="1" step="0.01" [value]="designerDraft().glideTime" (input)="updateDraftNumber('glideTime', $event)" class="range-input">
            </div>
          </div>

          <div class="designer-section">
            <h4 class="section-title">{{ tr('section.effects_modulation') }}</h4>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-pan">{{ tr('label.pan_lr') }}</label>
                <span class="value-display">{{ (designerDraft().pan * 100) | number:'1.0-0' }}%</span>
              </div>
              <input id="sd-pan" type="range" min="-1" max="1" step="0.1" [value]="designerDraft().pan" (input)="updateDraftNumber('pan', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-dist">{{ tr('label.distortion_mix') }}</label>
                <span class="value-display">{{ (designerDraft().distortionMix * 100) | number:'1.0-0' }}%</span>
              </div>
              <input id="sd-dist" type="range" min="0" max="1" step="0.05" [value]="designerDraft().distortionMix" (input)="updateDraftNumber('distortionMix', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-reverb">{{ tr('label.reverb_mix') }}</label>
                <span class="value-display">{{ (designerDraft().reverbMix * 100) | number:'1.0-0' }}%</span>
              </div>
              <input id="sd-reverb" type="range" min="0" max="1" step="0.05" [value]="designerDraft().reverbMix" (input)="updateDraftNumber('reverbMix', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-delay">{{ tr('label.delay_mix') }}</label>
                <span class="value-display">{{ (designerDraft().delayMix * 100) | number:'1.0-0' }}%</span>
              </div>
              <input id="sd-delay" type="range" min="0" max="1" step="0.05" [value]="designerDraft().delayMix" (input)="updateDraftNumber('delayMix', $event)" class="range-input">
            </div>

            <div class="form-group">
              <div class="label-row">
                <label class="form-label" for="sd-chorus">{{ tr('label.chorus_mix') }}</label>
                <span class="value-display">{{ (designerDraft().chorusMix * 100) | number:'1.0-0' }}%</span>
              </div>
              <input id="sd-chorus" type="range" min="0" max="1" step="0.05" [value]="designerDraft().chorusMix" (input)="updateDraftNumber('chorusMix', $event)" class="range-input">
            </div>

            <div class="form-row-half">
              <div class="form-group">
                <div class="label-row">
                  <label class="form-label small" for="sd-lfo-rate">{{ tr('label.lfo_rate') }}</label>
                  <span class="value-display">{{ tr('value.lfo_rate', { lfoRate: designerDraft().lfoRate }) }}</span>
                </div>
                <input id="sd-lfo-rate" type="range" min="0" max="20" step="0.1" [value]="designerDraft().lfoRate" (input)="updateDraftNumber('lfoRate', $event)" class="range-input">
              </div>
              <div class="form-group">
                <div class="label-row">
                  <label class="form-label small" for="sd-lfo-depth">{{ tr('label.lfo_depth') }}</label>
                  <span class="value-display">{{ designerDraft().lfoDepth }}</span>
                </div>
                <input id="sd-lfo-depth" type="range" min="0" max="200" step="1" [value]="designerDraft().lfoDepth" (input)="updateDraftNumber('lfoDepth', $event)" class="range-input">
              </div>
            </div>
          </div>

          <div class="color-picker-section">
            <span class="form-label">{{ tr('label.track_color') }}</span>
            <div class="color-palette">
              @for (color of presetColors; track color) {
                <button
                  type="button"
                  (click)="updateDraftValue('colorClass', color)"
                  class="color-dot"
                  [class]="color"
                  [class.active]="designerDraft().colorClass === color"
                  [attr.aria-label]="'Select color ' + color"
                ></button>
              }
            </div>
          </div>
        </div>

        <div class="designer-footer">
          <button type="button" (click)="preview.emit(designerDraft())" class="btn-secondary">{{ tr('button.preview_sound') }}</button>
          <div class="spacer"></div>
          <button type="button" (click)="close.emit()" class="btn-link">{{ tr('button.cancel') }}</button>
          <button type="button" (click)="save.emit(designerDraft())" class="btn-primary">{{ tr('button.save') }}</button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './sound-designer.component.scss',
})
export class SoundDesignerComponent implements OnChanges {
  protected readonly tr = tr;
  protected readonly waveforms: (OscillatorType | 'noise')[] = ['sine', 'square', 'sawtooth', 'triangle', 'noise'];

  @Input({ required: true }) preset!: SynthPreset;
  @Input({ required: true }) title!: string;
  @Input() isEditingTimelineNote = false;
  @Input() isEditingPreset = false;
  @Input() presetColors: string[] = [];

  @Output() save = new EventEmitter<SynthPreset>();
  @Output() close = new EventEmitter<void>();
  @Output() preview = new EventEmitter<SynthPreset>();

  designerDraft = signal<SynthPreset>(this.preset);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['preset'] && changes['preset'].currentValue) {
      this.designerDraft.set({ ...changes['preset'].currentValue });
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close.emit();
  }

  updateDraft(key: keyof SynthPreset, event: Event): void {
    this.updateDraftValue(key, (event.target as HTMLInputElement).value);
  }

  updateDraftNumber(key: keyof SynthPreset, event: Event): void {
    this.updateDraftValue(key, Number((event.target as HTMLInputElement).value));
  }

  updateDraftValue(key: keyof SynthPreset, value: any): void {
    this.designerDraft.update((draft) => ({ ...draft, [key]: value }));
  }
}
