import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { randomId } from 'src/app/random-id';
import { EditorStateService } from '@editor/services/editor-state.service';
import { ToastService } from '@editor/services/toastr.service';
import { MixerProjectData, SoundPatternPreset, SynthNote, SynthPreset } from '../../models/synth.types';
import { scoped } from '../../../i18n/i18n';
import { MixerTimelineComponent, SidebarDragPayload } from './components/mixer-timeline/mixer-timeline';
import { MixerToolbarComponent } from './components/mixer-toolbar/mixer-toolbar';
import { OscilloscopeComponent } from './components/oscilloscope/oscilloscope.component';
import { PresetListComponent } from './components/preset-list/preset-list.component';
import { SoundDesignerComponent } from './sound-designer/sound-designer.component';
import { PRESET_COLORS, SoundMixerStateService } from './sound-mixer-state.service';
import { SoundMixerPlaybackService } from './sound-mixer.service';

const tr = scoped('editor.sound_mixer');

/**
 * @component
 * @description
 * The SoundMixerComponent manages the entire sound mixing interface, including the timeline,
 * preset management, sound design tools, and playback controls. It orchestrates state changes
 * and interactions between various sub-components.
 */
@Component({
  selector: 'editor-sound-mixer',
  standalone: true,
  imports: [
    PresetListComponent,
    OscilloscopeComponent,
    SoundDesignerComponent,
    MixerToolbarComponent,
    MixerTimelineComponent,
  ],
  providers: [SoundMixerStateService, SoundMixerPlaybackService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sound-mixer.html',
  styleUrl: './sound-mixer.scss',
})
export class SoundMixerComponent implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly state = inject(SoundMixerStateService);
  protected readonly playback = inject(SoundMixerPlaybackService);

  private readonly confirmation = inject(ConfirmationService);
  private readonly assetService = inject(AssetService);
  private readonly editorState = inject(EditorStateService);
  private readonly toast = inject(ToastService);

  @ViewChild(MixerTimelineComponent) timeline?: MixerTimelineComponent;
  @ViewChild(PresetListComponent) presetList?: PresetListComponent;

  readonly presetColors = PRESET_COLORS;
  readonly isDesignerOpen = signal(false);
  readonly editingPresetId = signal<string | null>(null);
  readonly editingTimelineNoteId = signal<string | null>(null);
  readonly designerDraft = signal<SynthPreset>(this.getDefaultPreset());

  readonly isNamingPattern = signal(false);
  readonly patternNameDraft = signal('');
  readonly isSavingAsset = signal(false);

  externalDrag: SidebarDragPayload | null = null;

  /**
   * @computed
   * @description Determines if there is an active project loaded in the editor state.
   */
  readonly hasActiveProject = computed(() => !!this.editorState.activeProject()?.id);

  /**
   * @computed
   * @description Determines the title displayed for the sound designer panel, based on whether
   * a timeline note or a specific preset is being edited.
   */
  readonly designerTitle = computed(() => {
    if (this.editingTimelineNoteId()) return tr('designer.timeline_note_edit');
    if (this.editingPresetId()) {
      const presetName = this.state.presets().find((p) => p.id === this.editingPresetId())?.name;
      return tr('designer.preset_edit', { value1: presetName || 'Preset' });
    }
    return tr('group.designer_title');
  });

  /**
   * @method ngAfterViewInit
   * @description Initializes the playback service by loading a default demo song using the current state's presets.
   */
  ngAfterViewInit(): void {
    this.playback.loadDemoSong('chiptune_quest', this.state.presets());
  }

  /**
   * @method ngOnDestroy
   * @description Stops any active sequence playback when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.playback.stopSequence();
  }

  // ---- Keyboard Shortcuts ----

  /**
   * @method onKeyDown
   * @description Handles global keyboard events for actions like copy, paste, duplicate, undo, redo,
   * and playback control, unless the designer or naming prompt is active.
   * @param {KeyboardEvent} event - The keyboard event object.
   */
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.isDesignerOpen() || this.isNamingPattern()) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
      return;
    }

    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (mod && key === 'c' && this.state.selectedCount() > 0) {
      event.preventDefault();
      this.copySelected();
    } else if (mod && key === 'v' && this.state.hasClipboard()) {
      event.preventDefault();
      this.pasteClipboard();
    } else if (mod && key === 'd' && this.state.selectedCount() > 0) {
      event.preventDefault();
      this.state.duplicateSelection();
    } else if (mod && key === 'a') {
      event.preventDefault();
      this.state.selectAll();
    } else if (mod && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.state.redo();
      else this.state.undo();
    } else if (mod && key === 'y') {
      event.preventDefault();
      this.state.redo();
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      if (this.state.selectedCount() > 0) {
        event.preventDefault();
        this.state.removeSelectedNotes();
      }
    } else if (event.key === 'Escape') {
      this.state.clearSelection();
    } else if (event.code === 'Space') {
      event.preventDefault();
      if (this.playback.isPlaying() && !this.playback.isPaused()) {
        this.playback.pauseSequence();
      } else {
        this.triggerPlay();
      }
    }
  }

  // ---- Transport ----

  /**
   * @method triggerPlay
   * @description Starts the sequence playback, ensuring the playhead is visible on the timeline upon start.
   */
  triggerPlay(): void {
    this.playback.playSequence((t) => this.timeline?.ensurePlayheadVisible(t));
  }

  /**
   * @method onSeek
   * @description Seeks the playback position to a specified time, ensuring the playhead is visible.
   * @param {number} time - The time in the sequence to seek to.
   */
  onSeek(time: number): void {
    this.playback.seekTo(time, (t) => this.timeline?.ensurePlayheadVisible(t));
  }

  /**
   * @method onBpmChange
   * @description Updates the BPM of the project and rescales the playback sequence if the BPM has changed.
   * @param {number} newBpm - The new beats per minute value.
   */
  onBpmChange(newBpm: number): void {
    const ratio = this.state.setBpm(newBpm);
    if (ratio !== 1) {
      this.playback.rescaleForBpm(ratio, (t) => this.timeline?.ensurePlayheadVisible(t));
    }
  }

  // ---- Presets & Sound Designer ----

  /**
   * @method getDefaultPreset
   * @description Creates a default, blank SynthPreset object for use in the sound designer.
   * @returns {SynthPreset} A new default preset.
   */
  getDefaultPreset(): SynthPreset {
    return {
      id: randomId(),
      name: tr('group.preset_name'),
      waveform: 'sawtooth',
      frequency: 440,
      cutoff: 2000,
      duration: 0.5,
      colorClass: this.presetColors[2],
      delayMix: 0,
      lfoRate: 0,
      lfoDepth: 0,
      reverbMix: 0,
      distortionMix: 0,
      pan: 0,
      chorusMix: 0,
      glideTime: 0,
    };
  }

  /**
   * @method openDesigner
   * @description Opens the sound designer panel to create a new preset or edit an existing one.
   * @param {SynthPreset} [preset] - Optional preset to load for editing.
   */
  openDesigner(preset?: SynthPreset): void {
    this.editingTimelineNoteId.set(null);
    if (preset) {
      this.editingPresetId.set(preset.id);
      this.designerDraft.set({ ...preset });
    } else {
      this.editingPresetId.set(null);
      this.designerDraft.set(this.getDefaultPreset());
    }
    this.isDesignerOpen.set(true);
  }

  /**
   * @method openDesignerForTimelineNote
   * @description Opens the sound designer panel specifically to edit the preset associated with a timeline note.
   * @param {SynthNote} note - The timeline note whose preset is to be edited.
   */
  openDesignerForTimelineNote(note: SynthNote): void {
    this.editingPresetId.set(null);
    this.editingTimelineNoteId.set(note.id);
    this.designerDraft.set({ ...note });
    this.isDesignerOpen.set(true);
  }

  /**
   * @method closeDesigner
   * @description Closes the sound designer panel and resets the editing state.
   */
  closeDesigner(): void {
    this.isDesignerOpen.set(false);
    this.editingTimelineNoteId.set(null);
    this.editingPresetId.set(null);
  }

  /**
   * @method savePreset
   * @description Saves the current draft preset, either updating an existing preset or applying it to a timeline note.
   * @param {SynthPreset} draft - The preset data to save.
   */
  savePreset(draft: SynthPreset): void {
    const noteId = this.editingTimelineNoteId();
    if (noteId) {
      this.state.updateNote(noteId, draft);
    } else {
      this.state.savePreset(draft, this.editingPresetId());
    }
    this.closeDesigner();
  }

  /**
   * @method onDragStartPreset
   * @description Handles the start of a drag operation for a preset, setting up the drag payload.
   * @param {DragEvent} event - The drag event.
   * @param {SynthPreset} preset - The preset being dragged.
   */
  onDragStartPreset(event: DragEvent, preset: SynthPreset): void {
    this.externalDrag = { type: 'preset', preset };
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', preset.name);
    }
  }

  /**
   * @method onDragStartPattern
   * @description Handles the start of a drag operation for a sound pattern, setting up the drag payload.
   * @param {DragEvent} event - The drag event.
   * @param {SoundPatternPreset} pattern - The pattern being dragged.
   */
  onDragStartPattern(event: DragEvent, pattern: SoundPatternPreset): void {
    this.externalDrag = { type: 'pattern', pattern };
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', pattern.name);
    }
  }

  // ---- Selection, Clipboard & Pattern Creation ----

  /**
   * @method copySelected
   * @description Copies the currently selected notes to the clipboard state.
   */
  copySelected(): void {
    this.state.copySelection();
  }

  /**
   * @method pasteClipboard
   * @description Pastes the contents of the clipboard state at the current playback time or at the end of the selection.
   */
  pasteClipboard(): void {
    const selected = this.state.selectedNotes();
    const targetTime =
      this.playback.playbackTime() > 0
        ? this.playback.playbackTime()
        : selected.length
          ? Math.max(...selected.map((n) => n.startTime + n.duration))
          : 0;
    const targetTrack = selected.length ? Math.min(...selected.map((n) => n.trackIndex)) : 0;
    this.state.pasteAt(targetTime, targetTrack);
  }

  /**
   * @method openPatternNamePrompt
   * @description Initiates the process to name a new pattern based on the current selection.
   */
  openPatternNamePrompt(): void {
    if (this.state.selectedCount() === 0) return;
    this.patternNameDraft.set(tr('label.pattern_name_prompt_2', { length: this.state.patterns().length + 1 }));
    this.isNamingPattern.set(true);
  }

  /**
   * @method confirmSavePattern
   * @description Finalizes the creation of a new pattern using the drafted name and the current selection.
   * @returns {void}
   */
  confirmSavePattern(): void {
    const created = this.state.createPatternFromSelection(this.patternNameDraft());
    this.isNamingPattern.set(false);
    if (created) {
      this.presetList?.activeTab.set('patterns');
      this.toast.success(tr('status.pattern_saved', { name: created.name, length: created.notes.length }));
    }
  }

  // ---- Export & Project Persistence ----

  /**
   * @method saveWavToProject
   * @description Renders the current sequence as a WAV audio blob and uploads it as an asset to the active project.
   * @returns {Promise<void>} A promise that resolves when the upload is complete or rejects on failure.
   */
  async saveWavToProject(): Promise<void> {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId || this.isSavingAsset()) return;
    this.isSavingAsset.set(true);
    try {
      const blob = await this.playback.renderWavBlob();
      if (!blob) return;
      const fileName = `sound-mix-${Date.now()}.wav`;
      const file = new File([blob], fileName, { type: 'audio/wav' });
      await firstValueFrom(this.assetService.uploadAsset(projectId, file, '', undefined, 'rename'));
      this.toast.success(tr('status.wav_saved', { fileName: fileName }));
    } catch (err) {
      console.error('[SoundMixer] Failed to upload WAV asset', err);
      this.toast.error(tr('error.wav_save_failed'));
    } finally {
      this.isSavingAsset.set(false);
    }
  }

  /**
   * @method saveProjectJson
   * @description Exports the entire current state of the sound mixer project as a JSON file for local saving.
   * @returns {void}
   */
  saveProjectJson(): void {
    const data = this.state.toProjectData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sound-mix-${Date.now()}.mixer.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /**
   * @method loadProjectJson
   * @description Loads a mixer project from a provided JSON file, stopping any current playback.
   * @param {File} file - The file object containing the mixer project data.
   * @returns {Promise<void>} A promise that resolves when the project is loaded or rejects on parsing error.
   */
  async loadProjectJson(file: File): Promise<void> {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<MixerProjectData>;
      this.playback.stopSequence();
      this.state.loadProjectData(parsed);
      this.toast.success(tr('status.project_loaded', { name: file.name }));
    } catch (err) {
      console.error('[SoundMixer] Failed to load mixer project', err);
      this.toast.error(tr('error.project_load_invalid'));
    }
  }

  /**
   * @method clearTimeline
   * @description Prompts the user for confirmation before clearing all notes and sequences from the timeline.
   * @returns {void}
   */
  clearTimeline(): void {
    if (!this.state.sequence().length) return;
    this.confirmation
      .confirm({
        title: tr('button.clear_all'),
        message: tr('group.question'),
      })
      .subscribe((ok) => {
        if (ok) {
          this.playback.stopSequence();
          this.state.clearSequence();
        }
      });
  }
}