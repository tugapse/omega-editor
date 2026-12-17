import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, effect, inject, signal, untracked } from '@angular/core';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { EditorStateService } from '@editor/services/editor-state.service';
import { GrassRecipe, ModelRecipe, RockRecipe, TreeRecipe } from '@editor/scene/props/prop-types';
import { GrassPanel } from './panels/grass-panel/grass-panel';
import { ModelPanel } from './panels/model-panel/model-panel';
import { RockPanel } from './panels/rock-panel/rock-panel';
import { SettingsPanel } from './panels/settings-panel/settings-panel';
import { SourcePanel } from './panels/source-panel/source-panel';
import { TexturesPanel } from './panels/textures-panel/textures-panel';
import { TreePanel } from './panels/tree-panel/tree-panel';
import { PropPreview } from './preview/prop-preview';
import { PropCreatorState } from './prop-creator.state';
import { tr } from './prop-creator.utils';

/**
 * The Prop Creator: a prop's recipe on the right, its bake in the preview on
 * the left. Saving bakes and writes the .prop and the .prop.bin. Shown over
 * the scene, like the code editor.
 */
@Component({
  selector: 'editor-prop-creator',
  imports: [PropPreview, SourcePanel, RockPanel, GrassPanel, ModelPanel, TreePanel, TexturesPanel, SettingsPanel],
  templateUrl: './prop-creator.component.html',
  styleUrl: './prop-creator.component.scss',
  providers: [PropCreatorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropCreatorComponent implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly state = inject(PropCreatorState);
  private readonly editorState = inject(EditorStateService);
  private readonly explorer = inject(AssetsExplorerService);

  protected readonly aoOnly = signal(false);
  protected readonly name = computed(() => this.state.file()?.path.split('/').pop()?.replace(/\.prop$/, '') ?? '');
  protected readonly variants = computed(() => PropCreatorComponent.range(this.state.variantCount()));
  protected readonly levels = computed(() => PropCreatorComponent.range(this.state.doc()?.lod.levels ?? 0));
  protected readonly rock = computed(() => (this.state.doc()?.generator === 'rock' ? (this.state.doc()!.recipe as RockRecipe) : null));
  protected readonly grass = computed(() => (this.state.doc()?.generator === 'grass' ? (this.state.doc()!.recipe as GrassRecipe) : null));
  protected readonly tree = computed(() => (this.state.doc()?.generator === 'tree' ? (this.state.doc()!.recipe as TreeRecipe) : null));
  protected readonly model = computed(() => (this.state.doc()?.generator === 'model' ? (this.state.doc()!.recipe as ModelRecipe) : null));
  protected readonly shown = computed(() => {
    const s = this.state.stats();
    return s?.levels.find((l) => l.lod === this.state.lod()) ?? null;
  });

  constructor() {
    // A prop asked to open (from the explorer), also while this is already shown.
    effect(() => {
      const req = this.editorState.requestedProp();
      if (!req) return;
      untracked(() => {
        this.editorState.requestedProp.set(null);
        void this.openRequested(req);
      });
    });
  }

  ngOnInit(): void {
    window.addEventListener('keydown', this.onKey, true);
  }

  ngOnDestroy(): void {
    window.removeEventListener('keydown', this.onKey, true);
  }

  protected async close(): Promise<void> {
    if (this.state.dirty() && !(await this.explorer.ask(tr('question.discard_title'), tr('question.discard', { name: this.name() }), tr('button.discard')))) return;
    this.state.close();
  }

  protected categoryLabel(): string {
    const c = this.state.doc()?.category;
    return c ? tr(`label.category_${c}`) : '';
  }

  private async openRequested(req: { id: string; path: string }): Promise<void> {
    const current = this.state.file();
    if (current?.id === req.id) return;
    if (this.state.dirty() && !(await this.explorer.ask(tr('question.discard_title'), tr('question.discard', { name: this.name() }), tr('button.discard')))) return;
    await this.state.open(req);
  }

  private readonly onKey = (e: KeyboardEvent): void => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      e.stopPropagation();
      void this.state.save();
    }
  };

  private static range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }
}

