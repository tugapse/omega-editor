/**
 * Editor documents: project files only the editor reads (relief recipes…),
 * stored as a JSON envelope with the format id and version, and big number
 * arrays packed in one binary file beside it (like .gltf + .bin).
 *
 *   { "format": "omega.relief", "version": 1, "data": {…},
 *     "blobs": { "file": "Valley.relief.bin", "entries": { "mask": { "type": "u8", "offset": 0, "length": 4225 } } } }
 *
 * Pure: no Angular, no API. Loading and saving the files is the caller's.
 */
import { AssetDocumentFormat } from '../components/asset-explorer/asset-kinds';

/** Element type of a packed array. */
export type BlobType = 'f32' | 'u8';

/** Where one array is in the binary file. */
export interface BlobEntry {
  type: BlobType;
  /** Byte offset, a multiple of 4. */
  offset: number;
  /** Number of elements. */
  length: number;
}

/** The binary file of a document and the arrays in it. */
export interface BlobTable {
  /** File name of the binary, in the document's folder. */
  file: string;
  entries: Record<string, BlobEntry>;
}

/** The JSON of an editor document. */
export interface DocumentEnvelope<T = unknown> {
  format: string;
  version: number;
  data: T;
  blobs?: BlobTable;
}

/** Turns the data of version `n` into the data of version `n + 1`. */
export type Migration = (data: any) => any;

/** A document that cannot be read: not JSON, another format, or newer than this editor. */
export class DocumentError extends Error {
  constructor(public readonly reason: 'json' | 'format' | 'newer', message: string) {
    super(message);
  }
}

/** The arrays a document keeps in its binary file. */
export type BlobArrays = Record<string, Float32Array | Uint8Array>;

/** Reads and writes the editor's documents: JSON with a format, a version and, beside it, a binary. */
export class EditorDocuments {
  /**
   * The JSON text of a document.
   * @param format The kind's document format (id and current version).
   * @param data The document's data.
   * @param blobs The table of the binary file, when it has one.
   * @returns Indented JSON.
   */
  static write<T>(format: AssetDocumentFormat, data: T, blobs?: BlobTable): string {
    const envelope: DocumentEnvelope<T> = { format: format.id, version: format.version, data, ...(blobs ? { blobs } : {}) };
    return JSON.stringify(envelope, null, 2);
  }

  /**
   * Reads a document and brings its data up to the current version.
   * @param text The JSON text.
   * @param format The kind's document format.
   * @param migrations Migration from each older version to the next, by the version it starts from.
   * @returns The envelope, its data at the current version.
   * @throws DocumentError when the text is not a document of this format or is newer than the editor.
   */
  static read<T>(text: string, format: AssetDocumentFormat, migrations: Record<number, Migration> = {}): DocumentEnvelope<T> {
    let envelope: DocumentEnvelope;
    try {
      envelope = JSON.parse(text);
    } catch {
      throw new DocumentError('json', 'The document is not valid JSON.');
    }
    if (!envelope || typeof envelope !== 'object' || envelope.format !== format.id) {
      throw new DocumentError('format', `Not a ${format.id} document.`);
    }
    const from = Number.isInteger(envelope.version) ? envelope.version : 1;
    if (from > format.version) {
      throw new DocumentError('newer', `${format.id} version ${from} is newer than this editor (${format.version}).`);
    }
    let data = envelope.data;
    for (let v = from; v < format.version; v++) {
      const migrate = migrations[v];
      if (!migrate) throw new DocumentError('format', `No migration of ${format.id} from version ${v}.`);
      data = migrate(data);
    }
    return { ...envelope, version: format.version, data: data as T };
  }
}

