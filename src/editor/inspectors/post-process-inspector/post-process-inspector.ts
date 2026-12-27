import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { EngineQuality, PostProcessVolume, PostQuality } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { scoped } from '../../../i18n/i18n';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { POST_SECTIONS } from './post-process-fields';
import { READY_LOOKS, ReadyLook, ReadyLooks } from './ready-looks';

const tr = scoped('editor.inspectors.post_process_inspector');

/** The inspector of a post-process volume: where it counts, looks to start from, and each effect. */
@Component({
  selector: 'editor-post-process-inspector',
  imports: [BehaviourPanel, SettingSections],
  templateUrl: './post-process-inspector.html',
  styleUrls: ['../settings/settings.scss', './post-process-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PostProcessInspector {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  protected readonly sections = POST_SECTIONS;
  protected readonly looks = READY_LOOKS;
  protected target!: BehaviourTarget<PostProcessVolume>;

  @Input({ required: true }) set volume(volume: PostProcessVolume) {
    this.target = new BehaviourTarget(volume);
  }
  get volume(): PostProcessVolume {
    return this.target.behaviour;
  }

  /** Whether the view is drawn without all of the effects: by its switch, or by the preview quality. */
  protected get reduced(): boolean {
    return (EngineQuality.host.postEffects ?? PostQuality.Full) < PostQuality.Full;
  }

  protected use(look: ReadyLook): void {
    ReadyLooks.apply(this.volume, look);
    this.editor.sceneEdited.emit();
  }
}
