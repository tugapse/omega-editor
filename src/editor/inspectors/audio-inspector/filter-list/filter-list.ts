import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import {
  AUDIO_FILTER_PRESETS,
  AudioFilter,
  AudioFilterPreset,
  ClassType,
  ObjectInstanciator,
  UnknownAudioFilter,
  AudioFilterPresets,
} from 'omega-game-engine';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { ProjectSoundService } from '@editor/audio/project-sound.service';
import { scoped } from '../../../../i18n/i18n';
import { FilterField, FilterFields } from './filter-fields';

const tr = scoped('editor.inspectors.audio_inspector');

/** The filters of an emitter or a listener, in the order sound goes through them. */
@Component({
  selector: 'editor-filter-list',
  imports: [RangeFillDirective],
  templateUrl: './filter-list.html',
  styleUrl: './filter-list.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FilterList {
  protected readonly tr = tr;
  readonly toSlider = FilterFields.toSlider;

  protected readonly project = inject(ProjectSoundService);

  /** What has the filters. */
  @Input({ required: true }) owner!: { filters: AudioFilter[] };

  readonly presets: { id: AudioFilterPreset; label: string }[] = AUDIO_FILTER_PRESETS.map((id) => ({ id, label: tr(`preset.${PRESET_KEYS[id]}`) }));

  /** Every filter there is, the project's own ones included. */
  get available(): { className: string; label: string }[] {
    return ObjectInstanciator.getMetadata(ClassType.AudioFilter).map((m) => ({ className: m.name, label: FilterFields.label(m.name) }));
  }

  /** One row per filter, with its fields. Kept while the list is the same, so a slider being dragged is not drawn anew. */
  get rows(): { filter: AudioFilter; label: string; fields: (FilterField & { range: ReturnType<typeof FilterFields.sliderRange> })[]; unknown: boolean }[] {
    const filters = this.owner.filters;
    if (this.rowCache.length !== filters.length || this.rowCache.some((r, i) => r.filter !== filters[i])) {
      this.rowCache = filters.map((filter) => {
        const unknown = filter instanceof UnknownAudioFilter;
        const fields = unknown ? [] : FilterFields.of(filter).map((f) => ({ ...f, range: FilterFields.sliderRange(f) }));
        return { filter, label: FilterFields.label(filter.className), fields, unknown };
      });
    }
    return this.rowCache;
  }
  private rowCache: { filter: AudioFilter; label: string; fields: (FilterField & { range: ReturnType<typeof FilterFields.sliderRange> })[]; unknown: boolean }[] = [];

  add(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const filter = ObjectInstanciator.instanciateObjectFromJsonData<AudioFilter>(select.value);
    select.value = '';
    if (filter) this.owner.filters = [...this.owner.filters, filter];
  }

  /** Puts a preset's filters in place of the list. */
  usePreset(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const value = select.value;
    select.value = '';
    if (value.startsWith(OWN)) this.owner.filters = this.project.filtersOf(value.slice(OWN.length));
    else if (value) this.owner.filters = AudioFilterPresets.create(value as AudioFilterPreset);
  }

  /** The name being given to a new preset; null when none is being made. */
  newPreset: string | null = null;

  /** Keeps the list as a preset of the project, in place of the one with the same name. */
  savePreset(): void {
    const name = this.newPreset?.trim();
    if (!name) return;
    void this.project.savePreset(name, this.owner.filters);
    this.newPreset = null;
  }

  remove(filter: AudioFilter): void {
    this.owner.filters = this.owner.filters.filter((f) => f !== filter);
  }

  /** Moves a filter one place towards the start (-1) or the end (1). */
  move(index: number, by: -1 | 1): void {
    const filters = [...this.owner.filters];
    const [filter] = filters.splice(index, 1);
    filters.splice(index + by, 0, filter);
    this.owner.filters = filters;
  }

  slide(filter: AudioFilter, field: FilterField, event: Event): void {
    filter[field.key] = FilterFields.fromSlider(field, Number((event.target as HTMLInputElement).value));
  }

  type(filter: AudioFilter, field: FilterField, event: Event): void {
    const input = event.target as HTMLInputElement;
    if (field.kind === 'text') {
      filter[field.key] = input.value;
      return;
    }
    const value = Number(input.value);
    if (input.value.trim() && Number.isFinite(value)) filter[field.key] = Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, value));
    input.value = String(filter[field.key]);
  }
}

/** Before the name of a project's own preset in the list, so it is not taken for a built-in one. */
const OWN = 'project:';

/** The presets' names in the catalogue. */
const PRESET_KEYS: Record<AudioFilterPreset, string> = {
  telephone: 'telephone',
  radio: 'radio',
  underwater: 'underwater',
  behindWall: 'behind_wall',
  cave: 'cave',
};
