import { DocumentError, EditorDocuments } from 'src/editor/assets/documents/editor-document';
import { BlobPack } from 'src/editor/assets/documents/blob-pack';

describe('editor documents', () => {
  const format = { id: 'omega.test', version: 3 };

  it('reads back what it writes', () => {
    const text = EditorDocuments.write(format, { a: 1 });
    const doc = EditorDocuments.read<{ a: number }>(text, format);
    expect(doc.format).toBe('omega.test');
    expect(doc.version).toBe(3);
    expect(doc.data.a).toBe(1);
    expect(doc.blobs).toBeUndefined();
  });

  it('migrates older versions one step at a time', () => {
    const text = JSON.stringify({ format: 'omega.test', version: 1, data: { n: 1 } });
    const doc = EditorDocuments.read<{ n: number; steps: number[] }>(text, format, {
      1: (d) => ({ ...d, steps: [1] }),
      2: (d) => ({ ...d, n: d.n + 1, steps: [...d.steps, 2] }),
    });
    expect(doc.version).toBe(3);
    expect(doc.data).toEqual({ n: 2, steps: [1, 2] });
  });

  it('refuses another format, a newer version, bad JSON and a missing migration', () => {
    const reason = (f: () => unknown) => { try { f(); return null; } catch (e) { return (e as DocumentError).reason; } };
    expect(reason(() => EditorDocuments.read('{"format":"other","version":1,"data":{}}', format))).toBe('format');
    expect(reason(() => EditorDocuments.read('{"format":"omega.test","version":4,"data":{}}', format))).toBe('newer');
    expect(reason(() => EditorDocuments.read('{oops', format))).toBe('json');
    expect(reason(() => EditorDocuments.read('{"format":"omega.test","version":2,"data":{}}', format))).toBe('format');
  });

  it('packs arrays aligned to 4 bytes and unpacks copies', () => {
    const mask = new Uint8Array([1, 2, 3, 4, 5]);
    const heights = new Float32Array([0.5, -2, 1e6]);
    const { bytes, table } = BlobPack.pack({ mask, heights }, 'x.bin');
    expect(table.file).toBe('x.bin');
    expect(table.entries['mask']).toEqual({ type: 'u8', offset: 0, length: 5 });
    expect(table.entries['heights']).toEqual({ type: 'f32', offset: 8, length: 3 });
    expect(bytes.byteLength).toBe(20);
    const out = BlobPack.unpack(bytes, table);
    expect(Array.from(out['mask'])).toEqual([1, 2, 3, 4, 5]);
    expect(Array.from(out['heights'])).toEqual([0.5, -2, 1e6]);
    bytes[0] = 99;
    expect(out['mask'][0]).toBe(1);
  });

  it('leaves out entries past the end of the bytes', () => {
    const out = BlobPack.unpack(new Uint8Array(4), { file: 'x.bin', entries: { big: { type: 'f32', offset: 0, length: 2 } } });
    expect(out['big']).toBeUndefined();
  });
});
