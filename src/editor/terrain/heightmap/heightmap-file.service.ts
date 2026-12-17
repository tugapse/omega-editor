import { Injectable } from '@angular/core';
import { rawToHeightmap, rgbaToHeightmap, Heightmap } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { TiffFiles } from '@editor/assets/tiff/tiff-files';
import { TiffDecoder } from '@editor/assets/tiff/tiff-decoder';
import { TiffSamples } from '@editor/assets/tiff/tiff-samples';

const tr = scoped('editor.scene.terrain_factory');

/** A heightmap read from a file, with what the form needs to know about it. */
export interface LoadedHeightmap {
  map: Heightmap;
  /** 16 for .r16/.raw files and TIFFs of 16 bits or more; 8 for other images (a canvas gives 8 bits per channel). */
  bits: 8 | 16;
  fileName: string;
}

/** Picks and reads heightmap files. */
@Injectable({ providedIn: 'root' })
export class HeightmapFileService {
  /**
   * Reads a .r16/.raw file (16-bit, square), a TIFF (up to 32 bits) or another
   * image (its red channel).
   *
   * @param file The File object selected by the user.
   * @returns {Promise<LoadedHeightmap>} A promise that resolves with the loaded heightmap data.
   * @throws {Error} If the file is too small.
   */
  async load(file: File): Promise<LoadedHeightmap> {
    if (/\.(r16|raw)$/i.test(file.name)) {
      const map = rawToHeightmap(new Uint8Array(await file.arrayBuffer()));
      if (map.width < 2) throw new Error(tr('error.file_too_small'));
      return { map, bits: 16, fileName: file.name };
    }
    if (TiffFiles.matches(file.name)) {
      const image = await TiffDecoder.decode(await file.arrayBuffer());
      if (Math.min(image.width, image.height) < 2) throw new Error(tr('error.file_too_small'));
      return { map: TiffSamples.toHeightmap(image), bits: image.bits >= 16 ? 16 : 8, fileName: file.name };
    }
    const bitmap = await createImageBitmap(file);
    const c = document.createElement('canvas');
    c.width = bitmap.width;
    c.height = bitmap.height;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const map = rgbaToHeightmap(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    return { map, bits: 8, fileName: file.name };
  }

  /**
   * Opens the file picker for a heightmap; null when it is cancelled. Call it from a click.
   *
   * @returns {Promise<File | null>} A promise that resolves with the selected File object or null if cancelled.
   */
  pick(): Promise<File | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.png,.jpg,.jpeg,.webp,.tif,.tiff,.r16,.raw';
      input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
      input.addEventListener('cancel', () => resolve(null), { once: true });
      input.click();
    });
  }
}
