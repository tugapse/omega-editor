/**
 * The upload dialog's rows: where each file goes and which names collide.
 */
import { UploadItem } from '../../dropped-files-reader';
import { TiffFiles } from '@editor/assets/tiff/tiff-files';
import { TiffConverter } from '@editor/assets/tiff/tiff-converter';
import { AssetPaths } from '../../asset-paths';

/** What to do with a file whose name is already in use. */
export type ConflictChoice = 'rename' | 'replace' | 'skip';

/** The state of a file in the dialog. */
export type RowState = 'ready' | 'uploading' | 'done' | 'skipped' | 'error';

/** A file in the upload dialog. */
export interface UploadRow {
  id: number;
  file: File;
  name: string;
  /** Folder it was dropped in, relative to the upload's ('' for a loose file). */
  folder: string;
  state: RowState;
  progress: number;
  /** A TIFF: it is stored as a PNG. */
  fromTiff: boolean;
  choice: ConflictChoice;
  error?: string;
}

/** Where the upload goes. */
export interface UploadTarget {
  /** The folder the explorer shows ('' = project root). */
  folder: string;
  /** At the project root, sort loose files into folders by type. */
  sortByType: boolean;
}

/** The rows of the upload dialog. */
export class UploadRows {
  /**
   * A new row for a file. A TIFF already has the name of the PNG it becomes.
   * @param id The row's id; later rows have higher ones.
   * @param item The file and its folder.
   * @returns The row, ready to upload.
   */
  static create(id: number, item: UploadItem): UploadRow {
    const { file, folder } = item;
    const fromTiff = TiffFiles.matches(file.name);
    return { id, file, name: fromTiff ? TiffConverter.pngName(file.name) : file.name, folder, state: 'ready', progress: 0, fromTiff, choice: 'rename' };
  }

  /**
   * The folder a row's file is stored in. A file from a dropped folder keeps its
   * place in it; only loose files are sorted by type.
   * @param row The row.
   * @param target Where the upload goes.
   * @returns The folder path ('' = project root).
   */
  static destination(row: Pick<UploadRow, 'name' | 'folder'>, target: UploadTarget): string {
    if (row.folder) return AssetPaths.join(target.folder, row.folder);
    return AssetPaths.uploadFolder(target.folder, row.name, target.sortByType);
  }

  /**
   * The rows whose name is taken where they go, by a project file or by an
   * earlier row (names are compared without case).
   * @param rows All rows, in order.
   * @param target Where the upload goes.
   * @param namesIn The names in use in a folder.
   * @returns The ids of the rows in conflict.
   */
  static conflicting(rows: readonly UploadRow[], target: UploadTarget, namesIn: (folder: string) => string[]): Set<number> {
    const taken = new Map<string, Set<string>>();
    const conflicts = new Set<number>();
    for (const row of rows) {
      const folder = UploadRows.destination(row, target);
      let names = taken.get(folder);
      if (!names) taken.set(folder, (names = new Set(namesIn(folder).map((n) => n.toLowerCase()))));
      const name = row.name.toLowerCase();
      if (names.has(name)) conflicts.add(row.id);
      if (row.state !== 'skipped' && row.state !== 'error') names.add(name);
    }
    return conflicts;
  }
}

