import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { GrassRecipe, ModelRecipe, RockRecipe, TreeRecipe } from '@editor/props/prop-types';
import { PropDefaults } from '@editor/props/prop-defaults';
import { WorkspaceLayoutService } from '@editor/shell/docking/workspace-layout.service';
import { WindowService } from '@editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { PaneResizer } from '@editor/shell/workspace/pane-resizer';
import { GrassDetails } from './panels/grass-panel/grass-details/grass-details';
import { GrassPanel } from './panels/grass-panel/grass-panel';
import { ModelPanel } from './panels/model-panel/model-panel';
import { RockDetails } from './panels/rock-panel/rock-details/rock-details';
import { RockPanel } from './panels/rock-panel/rock-panel';
import { SettingsPanel } from './panels/settings-panel/settings-panel';
import { SourcePanel } from './panels/source-panel/source-panel';
import { TexturesPanel } from './panels/textures-panel/textures-panel';
import { TreeDetails } from './panels/tree-panel/tree-details/tree-details';
import { TreePanel } from './panels/tree-panel/tree-panel';
import { PropPreview } from './preview/prop-preview';
import { PropCreatorState } from './prop-creator.state';
import { RememberedFlag } from './remembered-flag';
import { PropFile } from './prop-files.service';
import { SavingBox } from './saving-box/saving-box';
import { tr } from './prop-creator.utils';

/** Room (px) the settings always leave to the preview. */
const VIEW_WIDTH = 160;

/**
 * The Prop Creator: a prop in a window, its recipe on the right and its bake in
 * the preview on the left. Saving bakes and writes the .prop and the .prop.bin.
 */
@Component({
  selector: 'editor-prop-creator',
  imports: [PropPreview, SourcePanel, RockPanel, RockDetails, GrassPanel, GrassDetails, ModelPanel, TreePanel, TreeDetails, TexturesPanel, SettingsPanel, SavingBox, PaneResizer],
  templateUrl: './prop-creator.component.html',
  styleUrl: './prop-creator.component.scss',
  providers: [PropCreatorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // It takes the focus wherever it is clicked, so that Ctrl+S is its own.
  host: { '(keydown)': 'onKey($event)', 'data-saves-itself': '', tabindex: '-1' },
})
export class PropCreatorComponent implements OnInit {
  protected readonly tr = tr;
  protected readonly state = inject(PropCreatorState);
  protected readonly layout = inject(WorkspaceLayoutService);
  protected readonly viewWidth = VIEW_WIDTH;
  private readonly confirmation = inject(ConfirmationService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly file = input.required<PropFile>();

  protected readonly aoOnly = signal(false);
  protected readonly variants = computed(() => PropCreatorComponent.range(this.state.variantCount()));
  protected readonly levels = computed(() => PropCreatorComponent.range(this.state.doc()?.lod.levels ?? 0));
  protected readonly rock = computed(() => (this.state.doc()?.generator === 'rock' ? (this.state.doc()!.recipe as RockRecipe) : null));
  protected readonly grass = computed(() => (this.state.doc()?.generator === 'grass' ? (this.state.doc()!.recipe as GrassRecipe) : null));
  protected readonly tree = computed(() => (this.state.doc()?.generator === 'tree' ? (this.state.doc()!.recipe as TreeRecipe) : null));
  protected readonly model = computed(() => (this.state.doc()?.generator === 'model' ? (this.state.doc()!.recipe as ModelRecipe) : null));
  protected readonly advanced = new RememberedFlag('omg_prop_advanced', false);
  /** What is generated has its simple settings first. */
  protected readonly hasSimple = computed(() => !this.model());
  /** Whether every setting shows. */
  protected readonly everything = computed(() => !this.hasSimple() || this.advanced.on());
  protected readonly person = new RememberedFlag('omg_prop_person', true);
  /** Beside grass it stands only when asked: most grass is small next to it. */
  private readonly personInGrass = new RememberedFlag('omg_prop_grass_person', false);
  protected readonly field = new RememberedFlag('omg_prop_field', true);
  protected readonly wind = new RememberedFlag('omg_prop_wind', !matchMedia('(prefers-reduced-motion: reduce)').matches);
  protected readonly standing = computed(() => (this.state.doc()?.category === 'grass' ? this.personInGrass : this.person));
  protected readonly inField = computed(() => !!this.grass() && this.field.on());
  protected readonly hasWind = computed(() => {
    const doc = this.state.doc();
    return !!doc && PropDefaults.wind(doc.category) !== 'none';
  });
  protected readonly leavesGiven = computed(() => {
    const parts = this.state.doc()?.material.parts;
    return !!(parts?.['leaves']?.albedo || parts?.['all']?.albedo);
  });
  protected readonly shown = computed(() => {
    const s = this.state.stats();
    return s?.levels.find((l) => l.lod === this.state.lod()) ?? null;
  });

  /** Opens a prop, or brings its window to the front. */
  static open(windows: WindowService, file: PropFile): void {
    windows.openOnceWhere(
      { component: PropCreatorComponent, kind: 'prop', title: file.path.split('/').pop() ?? file.path, iconName: 'fa-tree', footer: file.path, inputs: { file } },
      (w) => w.component === PropCreatorComponent && (w.inputs?.['file'] as PropFile | undefined)?.id === file.id,
    );
  }

  ngOnInit(): void {
    void this.state.open(this.file());
    // Once it is in its window.
    setTimeout(() => this.element.nativeElement.focus({ preventScroll: true }));
  }

  /** Whether the window may close: not while it saves, and it asks first when there are unsaved changes. */
  canClose(): boolean | Promise<boolean> {
    if (this.state.saving()?.phase === 'saving') return false;
    return !this.state.dirty() || this.confirmation.confirmDiscard(tr('question.discard', { name: this.file().path }));
  }

  protected categoryLabel(): string {
    const c = this.state.doc()?.category;
    return c ? tr(`label.category_${c}`) : '';
  }

  protected onKey(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
    event.preventDefault();
    event.stopPropagation();
    void this.state.save();
  }

  private static range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }
}

