import { ChangeDetectionStrategy, Component, computed, inject, input, OnDestroy, OnInit, output, signal } from '@angular/core';
import { ProjectResponse } from '../../../../api/models/omega-api.models';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { BuildCancelled, BuildError, BuildProgress, GameBuildResult, GameBuildService } from 'src/game-build/game-build.service';
import { HomeService } from '../../home.service';
import { scoped } from '../../../../../i18n/i18n';
import { BuildForm } from './build-form';
import { BuildOptions } from './build-options';
import { BuildResult } from './build-result';
import { HexColor } from 'src/shared/hex-color';
import { FileDownloadService } from 'src/shared/file-download.service';
import { ErrorText } from 'src/shared/error-text';

const tr = scoped('app.home.project_dialogs.build_dialog');

/** Build: exports the project as a game that plays in a browser. Options, then progress, then the zip. */
@Component({
  selector: 'app-build-dialog',
  imports: [BuildOptions, BuildResult],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './build-dialog.html',
  styleUrls: ['../home-dialogs.scss', './build-dialog.scss'],
})
export class BuildDialog implements OnInit, OnDestroy {
  protected readonly tr = tr;

  private readonly builder = inject(GameBuildService);
  private readonly home = inject(HomeService);
  private readonly downloads = inject(FileDownloadService);
  private readonly editorSettings = inject(EditorSettingsService);

  readonly project = input.required<ProjectResponse>();
  readonly closed = output<void>();

  /** The fields, once the project's files are known. */
  readonly form = signal<BuildForm | null>(null);
  /** Set while it builds. */
  readonly progress = signal<BuildProgress | null>(null);
  readonly result = signal<GameBuildResult | null>(null);
  readonly error = signal<string | null>(null);
  readonly fileName = computed(() => `${this.project().slug || 'game'}-${this.form()?.version()}.zip`);

  private abort: AbortController | null = null;

  ngOnInit(): void {
    void this.load();
  }

  ngOnDestroy(): void {
    this.abort?.abort();
  }

  private async load(): Promise<void> {
    try {
      const files = await this.builder.listFiles(this.project().id);
      const settings = await this.builder.loadSettings(this.project().id, files);
      const loadingScene = await this.builder.loadingScene(this.project().id, files);
      const background = this.editorSettings.settings.viewportClearColor;
      this.form.set(new BuildForm(this.project(), files, settings, HexColor.from([background.r, background.g, background.b]), loadingScene));
    } catch (err) {
      console.error(err);
      this.error.set(ErrorText.of(err, tr('error.files_not_loaded')));
    }
  }

  async build(): Promise<void> {
    const form = this.form();
    if (!form?.valid() || this.progress()) return;
    this.error.set(null);
    this.result.set(null);
    this.progress.set({ text: tr('status.starting'), done: null });
    const abort = (this.abort = new AbortController());
    try {
      const result = await this.builder.build(form.options(), abort.signal, (p) => {
        if (!abort.signal.aborted) this.progress.set(p);
      });
      this.result.set(result);
      this.download();
      await this.remember(form);
    } catch (err) {
      if (err instanceof BuildCancelled) return;
      console.error(err);
      this.error.set(err instanceof BuildError ? err.message : ErrorText.of(err, tr('error.build_failed')));
    } finally {
      if (this.abort === abort) this.progress.set(null);
    }
  }

  download(): void {
    const result = this.result();
    if (result) this.downloads.save(result.zip, this.fileName());
  }

  /** Back to the options. */
  again(): void {
    this.result.set(null);
  }

  cancel(): void {
    this.abort?.abort();
    this.progress.set(null);
  }

  /** While it builds, only Cancel closes: a click outside would lose the work. */
  close(): void {
    if (!this.progress()) this.closed.emit();
  }

  /** The next build starts from these choices. Not remembering them does not spoil the build. */
  private async remember(form: BuildForm): Promise<void> {
    const { gameVersion: version, startScene } = form.options();
    const saved = this.project().settings;
    try {
      await this.builder.saveSettings(this.project().id, form.settings());
      if (saved?.version !== version || saved?.startScene !== startScene) {
        await this.home.update(this.project(), { settings: { version, startScene } });
      }
    } catch (err) {
      console.warn('Could not save the build settings', err);
    }
  }
}
