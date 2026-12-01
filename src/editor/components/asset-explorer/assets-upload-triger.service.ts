import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { AssetUploadDialogComponent, UploadSummary } from './components/upload-dialog/asset-upload-dialog';

export interface UploadDialogOptions {
  projectId: string;
  folder: string;
  folderLabel: string;
  namesIn: (folder: string) => string[];
  files?: File[];
}

/**
 * Opens the upload dialog on top of everything (it is not part of any
 * window). Emits a summary after files were uploaded; completes when the
 * dialog closes.
 */
@Injectable({ providedIn: 'root' })
export class AssetsUploadTriggerService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private open: ComponentRef<AssetUploadDialogComponent> | null = null;

  openUploadDialog(options: UploadDialogOptions): Observable<UploadSummary> {
    const result$ = new Subject<UploadSummary>();
    if (this.open) {
      // Already open: add the files to it.
      if (options.files?.length) this.open.instance.add(options.files);
      result$.complete();
      return result$;
    }
    const ref = createComponent(AssetUploadDialogComponent, { environmentInjector: this.injector });
    ref.setInput('projectId', options.projectId);
    ref.setInput('folder', options.folder);
    ref.setInput('folderLabel', options.folderLabel);
    ref.setInput('namesIn', options.namesIn);
    ref.setInput('initialFiles', options.files ?? []);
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
