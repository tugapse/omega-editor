import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { TextureChoice } from '@editor/assets/texture-refs';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { ColorTableImage, EngineQuality, PostProcessVolume, PostQuality, Resources } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { FileDownloadService } from '../../../shared/file-download.service';
import { scoped } from '../../../i18n/i18n';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { TextureSlot } from '../texture-slot/texture-slot';
import { ColorTableFile } from './color-table-file';
import { LENS_SECTIONS, POST_SECTIONS } from './post-process-fields';
import { READY_LOOKS, ReadyLook, ReadyLooks } from './ready-looks';

const tr = scoped('editor.inspectors.post_process_inspector');

/** The inspector of a post-process volume: where it counts, looks to start from, and each effect. */
@Component({
  selector: 'editor-post-process-inspector',
  imports: [BehaviourPanel, SettingSections, TextureSlot],
  templateUrl: './post-process-inspector.html',
  styleUrls: ['../settings/settings.scss', './post-process-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PostProcessInspector {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  private readonly files = inject(FileDownloadService);
  private readonly changes = inject(ChangeDetectorRef);
  protected readonly sections = POST_SECTIONS;
  protected readonly lens = LENS_SECTIONS;
  protected readonly looks = READY_LOOKS;
  protected target!: BehaviourTarget<PostProcessVolume>;
  /** The image chosen for the colours is not a colour table. */
  protected notTable = false;

  @Input({ required: true }) set volume(volume: PostProcessVolume) {
    this.target = new BehaviourTarget(volume);
    void this.checkTable();
  }
  get volume(): PostProcessVolume {
    return this.target.behaviour;
  }

  /** Whether the view is drawn without all of the effects: by its switch, or by the preview quality. */
  protected get reduced(): boolean {
    return (EngineQuality.host.postEffects ?? PostQuality.Full) < PostQuality.Full;
  }

  protected setTable(choice: TextureChoice | null): void {
    this.target.set('colorTable.texture', choice?.uri ?? '');
    this.editor.sceneEdited.emit();
    void this.checkTable();
  }

  /** Saves a table that changes nothing, to change in a photo editor. */
  protected async saveTable(): Promise<void> {
    this.files.save(await ColorTableFile.png(), 'neutral-color-table.png');
  }

  /** The engine leaves out an image with another size: say so here. */
  private async checkTable(): Promise<void> {
    const uri = this.volume.colorTable.texture;
    this.notTable = false;
    if (!uri) return;
    const image = await Resources.for().loadImage(uri).catch(() => null);
    if (uri !== this.volume.colorTable.texture) return;
    this.notTable = !!image && !ColorTableImage.sizeOf(image.width, image.height);
    this.changes.markForCheck();
  }

  protected use(look: ReadyLook): void {
    ReadyLooks.apply(this.volume, look);
    this.editor.sceneEdited.emit();
  }
}
