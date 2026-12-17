import { BlobEntry, BlobTable, BlobArrays } from './editor-document';

/** Packs a document's arrays into one binary, and back. */
export class BlobPack {
  /**
   * Packs arrays into one binary, each at an offset aligned to 4 bytes.
   * Little-endian, as every browser the editor runs on.
   * @param arrays The arrays by name.
   * @param file The binary's file name, written in the table.
   * @returns The bytes and the table that finds each array in them.
   */
  static pack(arrays: BlobArrays, file: string): { bytes: Uint8Array; table: BlobTable } {
    const entries: Record<string, BlobEntry> = {};
    let size = 0;
    for (const [name, array] of Object.entries(arrays)) {
      entries[name] = { type: array instanceof Float32Array ? 'f32' : 'u8', offset: size, length: array.length };
      size += Math.ceil(array.byteLength / 4) * 4;
    }
    const bytes = new Uint8Array(size);
    for (const [name, array] of Object.entries(arrays)) {
      bytes.set(new Uint8Array(array.buffer, array.byteOffset, array.byteLength), entries[name].offset);
    }
    return { bytes, table: { file, entries } };
  }

  /**
   * The arrays of a binary, by the table written with it. Each is a copy.
   * @param bytes The binary's bytes.
   * @param table Its table.
   * @returns The arrays by name; entries past the end of the bytes are left out.
   */
  static unpack(bytes: ArrayBuffer | Uint8Array, table: BlobTable): BlobArrays {
    const all = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const out: BlobArrays = {};
    for (const [name, e] of Object.entries(table.entries)) {
      const size = e.type === 'f32' ? 4 : 1;
      if (e.offset + e.length * size > all.byteLength) continue;
      const copy = all.slice(e.offset, e.offset + e.length * size);
      out[name] = e.type === 'f32' ? new Float32Array(copy.buffer) : copy;
    }
    return out;
  }
}
