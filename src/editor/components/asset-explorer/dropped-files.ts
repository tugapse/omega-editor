/**
 * Reads what was dropped from the computer, folders included.
 *
 * `DataTransfer.files` lists a dropped folder as a single unreadable file, so
 * the entries API is used: it walks the folder, and each file keeps the path
 * it had in it.
 */

/** A file to upload and the folder it goes in, relative to the upload's folder ('' = directly in it). */
export interface UploadItem {
  file: File;
  folder: string;
}

/** What a drop holds. */
export interface DroppedFiles {
  items: UploadItem[];
  /** Files left out: hidden, system or empty ones found inside folders, and unreadable ones. */
  ignored: number;
}

/** Files that systems leave in folders. Lowercase. */
const SYSTEM_FILES = new Set(['thumbs.db', 'desktop.ini']);

/** Characters the API refuses in a name. */
const INVALID_CHARS = /[<>:"|?*\\/\x00-\x1F]/g;

/**
 * Files without a folder, as upload items.
 * @param files The files.
 * @returns One item per file.
 */
export function looseFiles(files: Iterable<File>): UploadItem[] {
  return Array.from(files, (file) => ({ file, folder: '' }));
}

/**
 * A folder's name as the API accepts it.
 * @param name The name on the computer.
 * @returns The name, with '_' in place of what cannot be stored.
 */
export function safeFolderName(name: string): string {
  return name.replace(INVALID_CHARS, '_').replace(/\.{2,}/g, '_').trim() || '_';
}

/**
 * Reads the dropped files, walking the folders. Call it in the drop event
 * itself: the browser empties the DataTransfer when the event ends, so the
 * entries are taken before anything is awaited.
 * @param transfer The drop's DataTransfer.
 * @returns The files with their folders, and how many were left out.
 */
export function readDroppedItems(transfer: DataTransfer | null): Promise<DroppedFiles> {
  const entries: FileSystemEntry[] = [];
  const loose: File[] = [];
  for (const item of Array.from(transfer?.items ?? [])) {
    if (item.kind !== 'file') continue;
    const entry = item.webkitGetAsEntry?.();
    if (entry?.isDirectory) {
      entries.push(entry);
      continue;
    }
    const file = item.getAsFile();
    if (file) loose.push(file);
  }
  if (!entries.length && !loose.length) loose.push(...Array.from(transfer?.files ?? []));
  return readEntries(entries, loose);
}

/**
 * Walks the dropped folders.
 * @param entries The dropped folders.
 * @param loose The files dropped beside them.
 * @returns The files with their folders, and how many were left out.
 */
async function readEntries(entries: FileSystemEntry[], loose: File[]): Promise<DroppedFiles> {
  return merge([{ items: looseFiles(loose), ignored: 0 }, ...(await Promise.all(entries.map((e) => walk(e, ''))))]);
}

/**
 * Joins the files of several entries, in order.
 * @param parts What each entry holds.
 * @returns All of it.
 */
function merge(parts: DroppedFiles[]): DroppedFiles {
  return { items: parts.flatMap((p) => p.items), ignored: parts.reduce((n, p) => n + p.ignored, 0) };
}

/**
 * Reads an entry. A folder's entries are read together: each answer waits for
 * its turn in the main thread, which the viewport keeps busy.
 * @param entry A file or folder.
 * @param parent The folder it is in, as it will be stored.
 * @returns Its files.
 */
async function walk(entry: FileSystemEntry, parent: string): Promise<DroppedFiles> {
  const leftOut: DroppedFiles = { items: [], ignored: 1 };
  // Hidden names are skipped inside a folder; a hidden folder dropped on purpose is read.
  if (parent && isHidden(entry.name)) return leftOut;
  try {
    if (entry.isDirectory) {
      const name = safeFolderName(entry.name);
      const folder = parent ? `${parent}/${name}` : name;
      const entries = await children(entry as FileSystemDirectoryEntry);
      return merge(await Promise.all(entries.map((e) => walk(e, folder))));
    }
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
    // The API refuses empty files.
    return file.size ? { items: [{ file, folder: parent }], ignored: 0 } : leftOut;
  } catch (err) {
    console.warn(`[assets] Could not read "${entry.fullPath}".`, err);
    return leftOut;
  }
}

/**
 * A folder's entries, by name. The browser hands them out in batches (100 in
 * Chrome) until an empty one.
 * @param folder The folder.
 * @returns All its entries.
 */
async function children(folder: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> {
  const reader = folder.createReader();
  const all: FileSystemEntry[] = [];
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
    if (!batch.length) return all.sort((a, b) => a.name.localeCompare(b.name));
    all.push(...batch);
  }
}

/**
 * Whether a name inside a folder is a hidden or system one.
 * @param name The file or folder name.
 * @returns True to leave it out.
 */
function isHidden(name: string): boolean {
  return name.startsWith('.') || SYSTEM_FILES.has(name.toLowerCase());
}
