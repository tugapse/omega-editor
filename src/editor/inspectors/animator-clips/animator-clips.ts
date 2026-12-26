import { ChangeDetectionStrategy, Component, HostListener, inject, Input, signal } from '@angular/core';
import { Animator, ModelPartUri, Resources } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorService } from '@editor/core/editor.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { DraggedAsset, OMEGA_ASSET_DRAG_TYPE } from '@editor/assets/texture-refs';
import { IMPORTABLE_MODEL } from '@editor/assets/explorer/model-import.service';
import { AnimatorClipList } from '@editor/animation/animator-clip-list';
import { ClipReload } from '@editor/animation/clip-reload';
import { AnimationSession } from '@editor/animation/animation-session.service';
import { scoped } from '../../../i18n/i18n';
import { ClipNames } from './clip-names';
import { AnimatorPreview } from './animator-preview';

const tr = scoped('editor.inspectors.animator_clips');
const ANIMATION = /\.anim$/i;

/** One clip of the list: where it comes from and the name it plays by. */
interface ClipRow {
  uri: string;
  /** The name given here; empty: the one in its file. */
  name: string;
  /** The name in its file, once read. */
  own: string;
  /** "<file> › #n". */
  source: string;
}

/** A model or animation file of the project. */
interface ModelFile {
  uri: string;
  name: string;
}

/**
 * The clips an animator plays: a name for each, where it comes from, and a button to take it
 * out. Dropping model files (a character, or animations exported on their own) adds their
 * clips, named after the file; so does choosing one from the list.
 */
@Component({
  selector: 'editor-animator-clips',
  templateUrl: './animator-clips.html',
  styleUrls: ['../settings/settings.scss', './animator-clips.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AnimatorClips {
  protected readonly tr = tr;
  private assets = inject(AssetService);
  private editor = inject(EditorService);
  private editorState = inject(EditorStateService);
  private animation = inject(AnimationSession);

  protected rows = signal<ClipRow[]>([]);
  protected isDragOver = signal(false);
  protected isOpen = signal(false);
  protected models = signal<ModelFile[]>([]);
  protected message = signal('');

  private animator!: Animator;
  /** Model file names by uri, from the project's assets. */
  private names = new Map<string, string>();

  @Input({ required: true }) set behaviour(animator: Animator) {
    this.animator = animator;
    this.message.set('');
    this.refresh();
    this.loadModels();
  }

  /** The name of the clip that plays now. */
  protected playing = signal('');

  /** Plays a clip in the scene view, to see it. */
  preview(index: number): void {
    const row = this.rows()[index];
    if (!row) return;
    // A clip made here is shown by its panel, which puts the scene back afterwards.
    if (AnimatorClipList.isFile(row.uri)) {
      if (this.animation.openFile(row.uri)) this.editorState.footerTab.set('animation');
      return;
    }
    AnimatorPreview.play(this.animator, row.name || row.own);
    this.playing.set(this.animator.currentClip?.name ?? '');
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  /** Gives a clip a name of its own; an empty one goes back to the name in its file. */
  rename(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    const taken = new Set(this.rows().filter((_, i) => i !== index).map((r) => r.name || r.own));
    const name = value ? ClipNames.unique(value, taken) : '';
    const names = this.animator.clipUris.map((_, i) => this.animator.clipNames[i] ?? '');
    const before = names[index] || this.rows()[index]?.own;
    names[index] = name;
    this.animator.clipNames = names;
    // The clip played first follows its new name.
    if (before && this.animator.defaultClip === before) this.animator.defaultClip = name || this.rows()[index].own;
    void this.apply();
  }

  remove(index: number): void {
    const removed = this.rows()[index];
    this.animator.clipUris = this.animator.clipUris.filter((_, i) => i !== index);
    this.animator.clipNames = this.animator.clipUris.length ? this.animator.clipNames.filter((_, i) => i !== index) : [];
    if (removed && this.animator.defaultClip === (removed.name || removed.own)) this.animator.defaultClip = '';
    void this.apply();
  }

  /** Adds every clip of a model file, named after it. */
  async addFile(file: ModelFile, event?: MouseEvent): Promise<void> {
    event?.stopPropagation();
    this.isOpen.set(false);
    this.message.set('');
    if (ANIMATION.test(file.name)) {
      this.names.set(file.uri, file.name);
      AnimatorClipList.add(this.animator, { uri: file.uri, name: ClipNames.stem(file.name) });
      return this.apply();
    }
    try {
      const model = await Resources.for(this.editor.gl).getModel(file.uri);
      if (!model.clips.length) {
        this.message.set(tr('info.no_clips', { name: file.name }));
        return;
      }
      const taken = this.rows().map((r) => r.name || r.own);
      const names = ClipNames.forFile(file.name, model.clips.map((c) => c.name), taken);
      const current = this.animator.clipUris.map((_, i) => this.animator.clipNames[i] ?? '');
      this.animator.clipUris = [...this.animator.clipUris, ...model.clips.map((_, i) => ModelPartUri.of(file.uri, 'anim', i))];
      this.animator.clipNames = [...current, ...names];
      this.names.set(file.uri, file.name);
      await this.apply();
    } catch (error) {
      console.error(`[AnimatorClips] Cannot read ${file.uri}`, error);
      this.message.set(tr('error.unreadable', { name: file.name }));
    }
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen.set(!this.isOpen());
  }

  @HostListener('document:click')
  close(): void {
    this.isOpen.set(false);
  }

  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    this.isDragOver.set(false);
    const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (!raw) return;
    event.preventDefault();
    const asset = JSON.parse(raw) as DraggedAsset;
    if (!IMPORTABLE_MODEL.test(asset.name) && !ANIMATION.test(asset.name)) {
      this.message.set(tr('info.not_a_model', { name: asset.name }));
      return;
    }
    void this.addFile({ uri: `asset://${asset.id}`, name: asset.name });
  }

  /** Loads the clips again, and shows the list as the animator now has it. */
  private async apply(): Promise<void> {
    this.refresh();
    // The Animation panel shows a clip on it: that pose stays.
    if (this.animation.previewing()) await ClipReload.of(this.animator);
    else {
      await this.animator.reloadClips();
      AnimatorPreview.keepPlaying(this.animator);
    }
    this.refresh();
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  /** The rows, with the names in the files read from the models (cached by the engine). */
  private refresh(): void {
    const animator = this.animator;
    const rows = animator.clipUris.map((uri, i) => ({ uri, name: animator.clipNames[i] ?? '', own: '', source: this.source(uri) }));
    this.rows.set(rows);
    this.playing.set(animator.currentClip?.name ?? '');
    rows.forEach(async (row, i) => {
      const part = ModelPartUri.parse(row.uri);
      if (!part) return;
      try {
        const own = (await Resources.for(this.editor.gl).getModel(part.modelUri)).clips[part.index]?.name ?? '';
        if (this.animator !== animator || this.rows()[i]?.uri !== row.uri) return;
        this.rows.update((list) => list.map((r, k) => (k === i ? { ...r, own } : r)));
        this.playing.set(animator.currentClip?.name ?? '');
      } catch {
        /* shown by its uri */
      }
    });
  }

  private source(uri: string): string {
    const part = ModelPartUri.parse(uri);
    if (!part) return this.names.get(uri) ?? uri;
    return `${this.names.get(part.modelUri) ?? part.modelUri.replace(/^asset:\/\//, '')} › #${part.index}`;
  }

  private loadModels(): void {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId) return;
    this.assets.listAssets(projectId).subscribe({
      next: (index) => {
        const models = index.assets.filter((a) => IMPORTABLE_MODEL.test(a.filename) || ANIMATION.test(a.filename)).map((a) => ({ uri: `asset://${a.id}`, name: a.filename }));
        for (const m of models) this.names.set(m.uri, m.name);
        this.models.set(models);
        this.refresh();
      },
    });
  }
}
