import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { HttpEventType } from '@angular/common/http';
import { UploadConflictMode } from 'src/app/api/models/omega-api.models';
import { AssetService } from 'src/app/api/services/asset.service';
import { OmegaDropzoneComponent } from '../omega-dropzone.component';
import { assetTypeOf, formatBytes, joinPath, nameError, typeIcon, typeLabel, uploadFolder } from '../../asset-paths';
import { errorMessage } from '../../assets-explorer.service';
import { isImportableModel, ModelImportService } from '../../model-import.service';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.upload_dialog.asset_upload_dialog');

type ConflictChoice = 'rename' | 'replace' | 'skip';
type RowState = 'ready' | 'uploading' | 'done' | 'skipped' | 'error';

interface UploadRow {
  id: number;
  file: File;
  name: string;
  state: RowState;
  progress: number;
  choice: ConflictChoice;
  error?: string;
}

export interface UploadSummary {
  uploaded: number;
  /** Paths of the uploaded files (the explorer selects them). */
  paths: string[];
  /** Import the uploaded 3D models as prefabs. */
  importModels: boolean;
}

/** Files uploaded at once. */
const CONCURRENCY = 3;

/**
 * Upload dialog: the files go to the folder the user is in (at the project
 * root, optionally sorted into Textures/Models/… by type). The type comes
 * from the extension. A name already in use asks: keep both, replace or skip.
 * Each file shows its progress; failures stay listed, the rest still upload.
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

  projectId = input.required<string>();
  /** Folder the explorer is showing ("" = project root). */
  folder = input('');
  folderLabel = input('');
  /** Names already used in a folder (case-insensitive check). */
  namesIn = input.required<(folder: string) => string[]>();
  initialFiles = input<File[]>([]);

  finished = output<UploadSummary>();
  closed = output<void>();

  private api = inject(AssetService);
  private imports = inject(ModelImportService);
  private nextId = 0;

  readonly rows = signal<UploadRow[]>([]);
  readonly sortByType = signal(true);
  readonly running = signal(false);
  readonly done = signal(false);
  /** Make a prefab for each uploaded 3D model (remembered). */
  readonly importModels = signal(this.imports.autoImport);
  readonly hasModels = computed(() => this.rows().some((r) => isImportableModel(r.name) && r.state !== 'skipped'));

  readonly atRoot = computed(() => this.folder() === '');
  readonly pending = computed(() => this.rows().filter((r) => r.state === 'ready' || r.state === 'error'));
  readonly conflicts = computed(() => this.rows().filter((r) => r.state === 'ready' && this.conflict(r)));
  readonly invalid = computed(() => this.rows().some((r) => r.state === 'ready' && !!nameError(r.name)));
  readonly failed = computed(() => this.rows().filter((r) => r.state === 'error').length);

  readonly icon = typeIcon;
  readonly label = typeLabel;
  readonly bytes = formatBytes;
  readonly typeOf = assetTypeOf;
  readonly nameProblem = nameError;

  ngOnInit(): void {
    if (this.initialFiles().length) this.add(this.initialFiles());
  }

  add(files: File[]): void {
    if (this.running()) return;
    this.done.set(false);
    this.rows.update((rows) => [
      ...rows.filter((r) => r.state !== 'done' && r.state !== 'skipped'),
      ...files.map((file) => ({ id: this.nextId++, file, name: file.name, state: 'ready' as RowState, progress: 0, choice: 'rename' as ConflictChoice })),
    ]);
  }

  remove(row: UploadRow): void {
    this.rows.update((rows) => rows.filter((r) => r !== row));
  }

  rename(row: UploadRow, name: string): void {
    this.patch(row, { name: name.trim() });
  }

  choose(row: UploadRow, choice: ConflictChoice): void {
    this.patch(row, { choice });
  }

  chooseAll(choice: ConflictChoice): void {
    this.rows.update((rows) => rows.map((r) => (r.state === 'ready' && this.conflict(r) ? { ...r, choice } : r)));
  }

  /** Folder a row goes to. */
  destination(row: UploadRow): string {
    return uploadFolder(this.folder(), row.name, this.sortByType());
  }

  /** True when the destination already has a file with this name (or another row uploads the same name there). */
  conflict(row: UploadRow): boolean {
    const dest = this.destination(row);
    const name = row.name.toLowerCase();
    if (this.namesIn()(dest).some((n) => n.toLowerCase() === name)) return true;
    return this.rows().some((r) => r !== row && r.id < row.id && r.state !== 'skipped' && r.state !== 'error' && this.destination(r) === dest && r.name.toLowerCase() === name);
  }

  async start(): Promise<void> {
    if (this.running() || this.invalid()) return;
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

  private uploadOne(row: UploadRow): Promise<string | null> {
    const conflict = this.conflict(row);
    if (conflict && row.choice === 'skip') {
      this.patch(row, { state: 'skipped' });
      return Promise.resolve(null);
    }
    const mode: UploadConflictMode = conflict ? (row.choice === 'replace' ? 'replace' : 'rename') : 'fail';
    this.patch(row, { state: 'uploading', progress: 0, error: undefined });
    return new Promise((resolve) => {
      this.api.uploadAssetWithProgress(this.projectId(), row.file, this.destination(row), mode, row.name).subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            this.patch(row, { progress: Math.round((event.loaded / event.total) * 100) });
          }
          if (event.type === HttpEventType.Response) {
            this.patch(row, { state: 'done', progress: 100 });
            resolve(event.body?.virtualPath ?? joinPath(this.destination(row), row.name));
          }
        },
        error: (err) => {
          this.patch(row, { state: 'error', error: errorMessage(err, 'Upload failed.') });
          resolve(null);
        },
      });
    });
  }

  private patch(row: UploadRow, changes: Partial<UploadRow>): void {
    this.rows.update((rows) => rows.map((r) => (r.id === row.id ? { ...r, ...changes } : r)));
  }

  setImportModels(on: boolean): void {
    this.importModels.set(on);
    this.imports.autoImport = on;
  }

  cancel(): void {
    if (!this.running()) this.closed.emit();
  }
}
