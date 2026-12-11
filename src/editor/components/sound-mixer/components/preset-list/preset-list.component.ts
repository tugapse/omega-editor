import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { SynthPreset } from '@editor/models/synth.types';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.preset_list');

@Component({
  selector: 'app-preset-list',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="preset-list-container">
      <div class="preset-list-header">
        <h2 class="preset-list-title">{{ tr('title.preset_list_title') }}</h2>
        <button (click)="add.emit()" class="btn-add">{{ tr('button.add') }}</button>
      </div>
      
      @for (preset of presets(); track preset.id) {
        <div 
          draggable="true"
          (dragstart)="dragStart.emit({ event: $event, preset: preset })"
          (click)="preview.emit(preset)"
          class="preset-item">
          
          <div class="preset-info">
            <div class="preset-color-dot" [class]="preset.colorClass"></div>
            <div>
              <div class="preset-name">{{ preset.name }}</div>
              <div class="preset-meta">{{ tr('label.preset_meta', { waveform: preset.waveform, frequency: preset.frequency }) }}</div>
            </div>
          </div>

          <div class="preset-actions">
            <button (click)="edit.emit(preset); $event.stopPropagation()" class="btn-action" [title]="tr('button.edit')">
              <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
            </button>
            <button (click)="preview.emit(preset); $event.stopPropagation()" class="btn-action" [title]="tr('button.preview')">
              <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './preset-list.component.scss'
})
export class PresetListComponent {
  protected readonly tr = tr;

  presets = input.required<SynthPreset[]>();

  add = output<void>();
  edit = output<SynthPreset>();
  preview = output<SynthPreset>();
  dragStart = output<{ event: DragEvent, preset: SynthPreset }>();
}