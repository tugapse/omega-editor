import { Component, ChangeDetectionStrategy, computed, input, output, signal } from '@angular/core';
import { PresetCategory, SoundPatternPreset, SynthPreset } from '@editor/models/synth.types';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.preset_list');

@Component({
  selector: 'app-preset-list',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="preset-list-container">
      <div class="sidebar-tabs">
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'presets'"
          (click)="activeTab.set('presets')"
        >
          {{ tr('title.preset_list_title') }}
          <span class="badge">{{ presets().length }}</span>
        </button>
        <button
          type="button"
          class="tab-btn"
          [class.active]="activeTab() === 'patterns'"
          (click)="activeTab.set('patterns')"
        >
          {{ tr('label.tab_patterns') }}
          <span class="badge">{{ patterns().length }}</span>
        </button>
      </div>

      @if (activeTab() === 'presets') {
        <div class="preset-list-header">
          <span class="preset-list-hint">{{ tr('info.drag_timeline_preset') }}</span>
          <button type="button" (click)="add.emit()" class="btn-add">{{ tr('button.add') }}</button>
        </div>

        <div class="category-filters">
          @for (cat of categories; track cat.id) {
            <button
              type="button"
              class="cat-chip"
              [class.active]="selectedCategory() === cat.id"
              (click)="selectedCategory.set(cat.id)"
            >{{ cat.label }}</button>
          }
        </div>

        <div class="preset-items">
          @for (preset of filteredPresets(); track preset.id) {
            <div
              draggable="true"
              (dragstart)="dragStart.emit({ event: $event, preset: preset })"
              (click)="preview.emit(preset)"
              class="preset-item"
            >
              <div class="preset-info">
                <div class="preset-color-dot" [class]="preset.colorClass"></div>
                <div class="preset-text">
                  <div class="preset-name">{{ preset.name }}</div>
                  <div class="preset-meta">{{ tr('label.preset_meta', { waveform: preset.waveform, frequency: preset.frequency }) }}</div>
                </div>
              </div>

              <div class="preset-actions">
                <button type="button" (click)="edit.emit(preset); $event.stopPropagation()" class="btn-action" [title]="tr('button.edit')">
                  <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                </button>
                <button type="button" (click)="duplicate.emit(preset); $event.stopPropagation()" class="btn-action" [title]="tr('button.duplicate_preset')">
                  <svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                </button>
                <button type="button" (click)="remove.emit(preset); $event.stopPropagation()" class="btn-action danger" [title]="tr('button.delete_preset')" [disabled]="presets().length <= 1">
                  <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="preset-list-header">
          <span class="preset-list-hint">{{ tr('info.multi_sound_clips') }}</span>
          <button
            type="button"
            class="btn-add"
            [disabled]="selectedCount() < 1"
            (click)="saveSelectionAsPattern.emit()"
            [title]="tr('button.save_as_pattern_hint')"
          >
            {{ tr('button.from_selection') }}
          </button>
        </div>

        <div class="preset-items">
          @for (pattern of patterns(); track pattern.id) {
            <div
              draggable="true"
              (dragstart)="patternDragStart.emit({ event: $event, pattern: pattern })"
              (click)="previewPattern.emit(pattern)"
              class="preset-item"
            >
              <div class="preset-info">
                <div class="preset-color-dot pattern-dot" [class]="pattern.colorClass"></div>
                <div class="preset-text">
                  <div class="preset-name">{{ pattern.name }}</div>
                  <div class="preset-meta">{{ tr('label.pattern_meta', { length: pattern.notes.length, pattern: pattern.duration.toFixed(2) }) }}</div>
                </div>
              </div>

              <div class="preset-actions">
                <button type="button" (click)="previewPattern.emit(pattern); $event.stopPropagation()" class="btn-action" [title]="tr('button.preview_pattern')">
                  <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </button>
                <button type="button" (click)="duplicatePattern.emit(pattern); $event.stopPropagation()" class="btn-action" [title]="tr('button.duplicate_pattern')">
                  <svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                </button>
                <button type="button" (click)="removePattern.emit(pattern); $event.stopPropagation()" class="btn-action danger" [title]="tr('button.delete_pattern')">
                  <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
              </div>
            </div>
          } @empty {
            <p class="empty-patterns">
              {{ tr('info.empty_pattern_drag_timeline') }} <b>{{ tr('button.from_selection') }}</b> {{ tr('info.empty_pattern_save_preset') }}
            </p>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './preset-list.component.scss',
})
export class PresetListComponent {
  protected readonly tr = tr;

  readonly activeTab = signal<'presets' | 'patterns'>('presets');
  readonly selectedCategory = signal<'all' | PresetCategory>('all');
  readonly categories: { id: 'all' | PresetCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'drums', label: tr('label.category_drums') },
    { id: 'bass', label: tr('label.category_bass') },
    { id: 'synth', label: tr('label.category_synth') },
    { id: 'fx', label: 'FX' },
  ];

  presets = input.required<SynthPreset[]>();
  patterns = input<SoundPatternPreset[]>([]);
  selectedCount = input<number>(0);

  readonly filteredPresets = computed(() => {
    const cat = this.selectedCategory();
    const list = this.presets();
    return cat === 'all' ? list : list.filter((p) => p.category === cat);
  });

  add = output<void>();
  edit = output<SynthPreset>();
  duplicate = output<SynthPreset>();
  remove = output<SynthPreset>();
  preview = output<SynthPreset>();
  dragStart = output<{ event: DragEvent; preset: SynthPreset }>();

  saveSelectionAsPattern = output<void>();
  previewPattern = output<SoundPatternPreset>();
  duplicatePattern = output<SoundPatternPreset>();
  removePattern = output<SoundPatternPreset>();
  patternDragStart = output<{ event: DragEvent; pattern: SoundPatternPreset }>();
}
