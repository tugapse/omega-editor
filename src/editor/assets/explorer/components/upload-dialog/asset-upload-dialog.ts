import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { HttpEventType } from '@angular/common/http';
import { UploadConflictMode } from 'src/app/api/models/omega-api.models';
import { AssetService } from 'src/app/api/services/asset.service';
import { OmegaDropzoneComponent } from '../omega-dropzone.component';
import { DroppedFiles, UploadItem } from '../../dropped-files-reader';
import { ModelImportService } from '../../model-import.service';
import { ConflictChoice, UploadRow, UploadTarget, UploadRows } from './upload-rows';
import { scoped } from '../../../../../i18n/i18n';
import { ErrorText } from '../../../../../shared/error-text';
import { TiffConverter } from '@editor/assets/tiff/tiff-converter';
import { AssetTypes } from '../../asset-types';
import { AssetFormat } from '../../asset-format';
import { AssetPaths } from '../../asset-paths';

const tr = scoped('editor.asset_explorer.upload_dialog.asset_upload_dialog');

/**
 * Summary object detailing the results of a batch upload operation.
 */
export interface UploadSummary {
  /** The total number of files successfully uploaded. */
  uploaded: number;
  /** Paths of the uploaded files (the explorer selects them). */
  paths: string[];
  /** Flag indicating whether uploaded 3D models should be imported as prefabs. */
  importModels: boolean;
}

/** Files uploaded at once. */
const CONCURRENCY = 3;

/**
 * Upload dialog: the files go to the folder the user is in (at the project
 * root, optionally sorted into Textures/Models/... by type). A dropped folder
 * keeps its hierarchy, and TIFFs are stored as PNG. The type comes from the extension. A name already in use asks: keep both, replace or skip.
 * Each file shows its progress; failures stay listed, the rest still upload.
 * @component
 */
@Component({
  selector: 'omega-asset-upload-dialog',
  standalone: true,
  imports: [OmegaDropzoneComponent],
  templateUrl: './asset-upload-dialog.html',
  styleUrls: ['./asset-upload-dialog.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetUploadDialogComponent implements OnInit {
  protected readonly tr = tr;

  /** The ID of the project where assets are being uploaded. */
  projectId = input.required<string>();
  /** Folder the explorer is showing ("" = project root). */
  folder = input('');
  /** Label corresponding to the current folder view. */
  folderLabel = input('');
  /** Function providing an array of names already used in a specific folder (case-insensitive check). */
  namesIn = input.required<(folder: string) => string[]>();
  /** Files dropped on the explorer to start with, maybe still being read. */
  initialFiles = input<Promise<DroppedFiles> | null>(null);

  /** Emitted when the upload process completes. */
  finished = output<UploadSummary>();
  /** Emitted when the dialog is closed, regardless of upload status. */
  closed = output<void>();

  private api = inject(AssetService);
  private imports = inject(ModelImportService);
  private nextId = 0;

  /** Signal holding the current list of upload rows. */
  readonly rows = signal<UploadRow[]>([]);
  /** Drops still being read. */
  readonly reading = signal(0);
  /** Files of dropped folders that were left out (hidden, system, empty). */
  readonly ignored = signal(0);
  /** Signal controlling whether files are sorted by type. */
  readonly sortByType = signal(true);
  /** Signal indicating if the upload process is currently running. */
  readonly running = signal(false);
  /** Signal indicating if all processing (successful or failed) is complete. */
  readonly done = signal(false);
  /** Make a prefab for each uploaded 3D model (remembered). */
  readonly importModels = signal(this.imports.autoImport);
  /** Computed signal: true if any row is an importable model and has not been skipped. */
  readonly hasModels = computed(() => this.rows().some((r) => ModelImportService.isImportable(r.name) && r.state !== 'skipped'));

  /** Computed signal: true if the current folder is the project root. */
  readonly atRoot = computed(() => this.folder() === '');
  /** Computed signal: where the upload goes. */
  private readonly target = computed<UploadTarget>(() => ({ folder: this.folder(), sortByType: this.sortByType() }));
  /** Computed signal: ids of the rows whose name is taken. */
  private readonly conflictIds = computed(() => UploadRows.conflicting(this.rows(), this.target(), this.namesIn()));
  /** Computed signal: rows that are ready to upload or have encountered an error. */
  readonly pending = computed(() => this.rows().filter((r) => r.state === 'ready' || r.state === 'error'));
  /** Computed signal: rows that are ready and have a name conflict. */
  readonly conflicts = computed(() => this.rows().filter((r) => r.state === 'ready' && this.conflict(r)));
  /** Computed signal: true if any ready row has a name error. */
  readonly invalid = computed(() => this.rows().some((r) => r.state === 'ready' && !!AssetPaths.nameError(r.name)));
  /** Computed signal: the count of rows that have failed during upload. */
  readonly failed = computed(() => this.rows().filter((r) => r.state === 'error').length);

  readonly icon = AssetTypes.icon;
  readonly label = AssetTypes.label;
  readonly bytes = AssetFormat.bytes;
  readonly typeOf = AssetTypes.ofName;
  readonly nameProblem = AssetPaths.nameError;

  /**
   * Lifecycle hook called after component initialization.
   * Initializes the row list if initial files are provided.
   */
  ngOnInit(): void {
    const dropped = this.initialFiles();
    if (dropped) void this.receive(dropped);
  }

  /**
   * Adds files still being read (a dropped folder takes a moment) to the queue.
   * @param dropped What was dropped or picked.
   */
  async receive(dropped: Promise<DroppedFiles>): Promise<void> {
    this.reading.update((n) => n + 1);
    try {
      const { items, ignored } = await dropped;
      this.ignored.update((n) => n + ignored);
      this.add(items);
    } finally {
      this.reading.update((n) => n - 1);
    }
  }

  /**
   * Adds a batch of new files to the upload queue if the process is not already running.
   * @param items The files, with their folders.
   */
  private add(items: UploadItem[]): void {
    if (this.running()) return;
    this.done.set(false);
    this.rows.update((rows) => [
      ...rows.filter((r) => r.state !== 'done' && r.state !== 'skipped'),
      ...items.map((item) => UploadRows.create(this.nextId++, item)),
    ]);
  }

  /**
   * Removes a specific row from the upload queue.
   * @param row The UploadRow object to remove.
   */
  remove(row: UploadRow): void {
    this.rows.update((rows) => rows.filter((r) => r !== row));
  }

  /**
   * Renames a specific row in the queue.
   * @param row The row to modify.
   * @param name The new name for the file.
   */
  rename(row: UploadRow, name: string): void {
    this.patch(row, { name: name.trim() });
  }

  /**
   * Sets the conflict resolution choice for a specific row.
   * @param row The row to modify.
   * @param choice The chosen conflict resolution strategy ('rename', 'replace', or 'skip').
   */
  choose(row: UploadRow, choice: ConflictChoice): void {
    this.patch(row, { choice });
  }

  /**
   * Applies a chosen conflict resolution strategy to all ready rows that have a conflict.
   * @param choice The conflict resolution strategy to apply to all conflicting rows.
   */
  chooseAll(choice: ConflictChoice): void {
    this.rows.update((rows) => rows.map((r) => (r.state === 'ready' && this.conflict(r) ? { ...r, choice } : r)));
  }

  /**
   * Determines the target folder path for a given row based on the current view and sorting preference.
   * @param row The row whose destination needs to be calculated.
   * @returns The calculated destination folder path.
   */
  destination(row: UploadRow): string {
    return UploadRows.destination(row, this.target());
  }

  /**
   * Whether a row's name is taken where it goes, by a project file or an earlier row.
   * @param row The row to check for conflicts.
   * @returns True if a conflict exists.
   */
  conflict(row: UploadRow): boolean {
    return this.conflictIds().has(row.id);
  }

  /**
   * Initiates the asset upload process.
   * Processes files concurrently up to CONCURRENCY limit.
   * Emits 'finished' upon completion, and 'closed' if no failures occurred.
   * @returns A promise that resolves when all uploads have been attempted.
   */
  async start(): Promise<void> {
    if (this.running() || this.reading() || this.invalid()) return;
    this.running.set(true);
    const queue = this.rows().filter((r) => r.state === 'ready' || r.state === 'error');
    const paths: string[] = [];
    const worker = async () => {
      for (let row = queue.shift(); row; row = queue.shift()) {
        const path = await this.uploadOne(row);
        if (path) paths.push(path);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    this.running.set(false);
    this.done.set(true);
    const uploaded = this.rows().filter((r) => r.state === 'done').length;
    if (uploaded) this.finished.emit({ uploaded, paths, importModels: this.importModels() });
    // Close by itself when everything went through.
    if (!this.failed()) this.closed.emit();
  }

  /**
   * Handles the upload of a single file row, respecting conflict choices.
   * @param row The row representing the file to upload.
   * @returns A promise that resolves with the virtual path if successful, or null otherwise.
   */
  private async uploadOne(row: UploadRow): Promise<string | null> {
    const conflict = this.conflict(row);
    if (conflict && row.choice === 'skip') {
      this.patch(row, { state: 'skipped' });
      return null;
    }
    const mode: UploadConflictMode = conflict ? (row.choice === 'replace' ? 'replace' : 'rename') : 'fail';
    this.patch(row, { state: 'uploading', progress: 0, error: undefined });
    let file = row.file;
    if (row.fromTiff) {
      try {
        file = await TiffConverter.toPng(row.file);
      } catch (err) {
        console.error(`[assets] "${row.file.name}" could not be converted to PNG.`, err);
        this.patch(row, { state: 'error', error: tr('error.tiff_failed') });
        return null;
      }
    }
    return new Promise((resolve) => {
      this.api.uploadAssetWithProgress(this.projectId(), file, this.destination(row), mode, row.name).subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            this.patch(row, { progress: Math.round((event.loaded / event.total) * 100) });
          }
          if (event.type === HttpEventType.Response) {
            this.patch(row, { state: 'done', progress: 100 });
            resolve(event.body?.virtualPath ?? AssetPaths.join(this.destination(row), row.name));
          }
        },
        error: (err) => {
          this.patch(row, { state: 'error', error: ErrorText.of(err, 'Upload failed.') });
          resolve(null);
        },
      });
    });
  }

  /**
   * Updates a specific row in the signal array by applying changes.
   * @param row The row whose state needs updating.
   * @param changes A partial object containing the fields to change.
   */
  private patch(row: UploadRow, changes: Partial<UploadRow>): void {
    this.rows.update((rows) => rows.map((r) => (r.id === row.id ? { ...r, ...changes } : r)));
  }

  /**
   * Programmatically sets the auto-import flag for models and updates the internal service state.
   * @param on Boolean indicating whether models should be imported.
   */
  setImportModels(on: boolean): void {
    this.importModels.set(on);
    this.imports.autoImport = on;
  }

  /**
   * Cancels the ongoing upload process and emits the closed event immediately.
   */
  cancel(): void {
    if (!this.running()) this.closed.emit();
  }
}