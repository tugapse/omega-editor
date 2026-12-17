import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { DroppedFiles } from './dropped-files-reader';
import { AssetUploadDialogComponent, UploadSummary } from './components/upload-dialog/asset-upload-dialog';

/**
 * @interface UploadDialogOptions
 * @description Defines the configuration options required to open the asset upload dialog.
 */
export interface UploadDialogOptions {
  /** The ID of the project associated with the upload. */
  projectId: string;
  /** The target folder path for the upload. */
  folder: string;
  /** A human-readable label for the target folder. */
  folderLabel: string;
  /** A function that determines the list of names present in the specified folder. */
  namesIn: (folder: string) => string[];
  /** Files dropped on the explorer, maybe still being read. */
  files?: Promise<DroppedFiles>;
}

/**
 * Opens the upload dialog on top of everything (it is not part of any
 * window). Emits a summary after files were uploaded; completes when the
 * dialog closes.
 * @description Manages the lifecycle and presentation of the asset upload dialog component.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class AssetsUploadTriggerService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private open: ComponentRef<AssetUploadDialogComponent> | null = null;

  /**
   * Opens the asset upload dialog, returning an Observable that emits the upload summary upon completion.
   * If a dialog is already open, it adds the provided files to the existing dialog and completes immediately.
   * @param options Configuration options for the upload dialog.
   * @returns An Observable<UploadSummary> that emits the summary when the dialog finishes or closes.
   */
  openUploadDialog(options: UploadDialogOptions): Observable<UploadSummary> {
    const result$ = new Subject<UploadSummary>();
    if (this.open) {
      // Already open: add the files to it.
      if (options.files) void this.open.instance.receive(options.files);
      result$.complete();
      return result$;
    }
    const ref = createComponent(AssetUploadDialogComponent, { environmentInjector: this.injector });
    ref.setInput('projectId', options.projectId);
    ref.setInput('folder', options.folder);
    ref.setInput('folderLabel', options.folderLabel);
    ref.setInput('namesIn', options.namesIn);
    ref.setInput('initialFiles', options.files ?? null);
    ref.instance.finished.subscribe((summary) => result$.next(summary));
    ref.instance.closed.subscribe(() => {
      result$.complete();
      this.appRef.detachView(ref.hostView);
      ref.destroy();
      this.open = null;
    });
    this.appRef.attachView(ref.hostView);
    document.body.appendChild((ref.hostView as any).rootNodes[0] as HTMLElement);
    this.open = ref;
    return result$.asObservable();
  }
}