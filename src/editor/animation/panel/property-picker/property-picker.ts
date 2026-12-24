import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal } from '@angular/core';
import { SceneEntity, TrackBinding } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';
import { AnimationSession } from '../../animation-session.service';
import { AnimatableField, AnimatableFields } from '../../model/animatable-fields';
import { ClipEdits } from '../../model/clip-edits';
import { TrackRows } from '../animation-timeline/track-row';

const tr = scoped('editor.animation.panel.property_picker');

interface Choice {
  id: string;
  field: AnimatableField;
  label: string;
}

/** "Add property": an entity under the Animator and one of its properties. */
@Component({
  selector: 'editor-property-picker',
  templateUrl: './property-picker.html',
  styleUrl: './property-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:pointerdown)': 'onOutside($event)', '(keydown.escape)': 'open.set(false)' },
})
export class PropertyPicker {
  protected readonly tr = tr;
  private readonly session = inject(AnimationSession);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly open = signal(false);
  protected readonly place = signal({ left: 0, bottom: 0 });
  protected readonly search = signal('');
  protected readonly entities = signal<{ entity: SceneEntity; name: string }[]>([]);
  protected readonly entity = signal<SceneEntity | null>(null);

  /** The entity's properties that the clip does not have yet. */
  protected readonly choices = computed<Choice[]>(() => {
    const root = this.session.root(), entity = this.entity(), clip = this.session.clip();
    const path = root && entity && TrackBinding.pathTo(root, entity);
    if (!path || !clip) return [];
    const words = this.search().toLowerCase().split(/\s+/).filter(Boolean);
    return AnimatableFields.of(entity)
      .map((field) => ({ id: `${field.component}.${field.property}`, field, label: TrackRows.label(field.component, field.property) }))
      .filter((c) => !ClipEdits.track(clip, ClipEdits.keyOf({ path, ...c.field })) && words.every((w) => c.label.toLowerCase().includes(w)));
  });

  protected toggle(event: MouseEvent): void {
    if (this.open()) return this.open.set(false);
    const root = this.session.root();
    if (!root) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.place.set({ left: box.left, bottom: window.innerHeight - box.top + 4 });
    this.entities.set(root.tree().map((entity) => ({ entity, name: TrackBinding.pathTo(root, entity)?.join(' / ') || root.name })));
    if (!this.entities().some((e) => e.entity === this.entity())) this.entity.set(root);
    this.search.set('');
    this.open.set(true);
  }

  protected choose(event: Event): void {
    this.entity.set(this.entities()[(event.target as HTMLSelectElement).selectedIndex]?.entity ?? null);
  }

  protected add(choice: Choice): void {
    const entity = this.entity();
    if (entity) this.session.addField(entity, choice.field);
  }

  protected onOutside(event: Event): void {
    if (this.open() && !this.element.nativeElement.contains(event.target as Node)) this.open.set(false);
  }
}
