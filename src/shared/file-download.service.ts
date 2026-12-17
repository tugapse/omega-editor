import { Injectable } from '@angular/core';

/** Hands files to the browser to save on the disk. */
@Injectable({ providedIn: 'root' })
export class FileDownloadService {
  /**
   * Saves a file.
   * @param blob Its content.
   * @param name Its name.
   */
  save(blob: Blob, name: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}
