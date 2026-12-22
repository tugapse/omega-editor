import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { SpriteRendererBehaviour } from 'omega-game-engine';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { TextureChoice } from '@editor/assets/texture-refs';
import { scoped } from '../../../i18n/i18n';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SPRITE_SECTIONS } from './sprite-fields';

const tr = scoped('editor.inspectors.sprite_inspector');

/** A sprite renderer's inspector: its image, size, sheet frame and sorting. */
@Component({
  selector: 'editor-sprite-inspector',
  imports: [BehaviourPanel, SettingSections, TextureSlot],
  templateUrl: './sprite-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SpriteInspector {
  protected readonly tr = tr;
  protected readonly sections = SPRITE_SECTIONS;
  protected target!: BehaviourTarget<SpriteRendererBehaviour>;

  @Input({ required: true }) set sprite(sprite: SpriteRendererBehaviour) {
    this.target = new BehaviourTarget(sprite);
  }

  protected get size(): string {
    const [w, h] = this.target.behaviour.size;
    return `${+w.toFixed(3)} × ${+h.toFixed(3)}`;
  }

  protected setImage(choice: TextureChoice | null): void {
    this.target.set('textureUri', choice?.uri ?? '');
  }
}
