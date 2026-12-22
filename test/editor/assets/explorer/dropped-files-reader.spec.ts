import { DroppedFiles, DroppedFilesReader } from 'src/editor/assets/explorer/dropped-files-reader';

/** A fake dropped file. */
function fileEntry(name: string, content = 'x'): FileSystemEntry {
  return {
    name, fullPath: `/${name}`, isFile: true, isDirectory: false,
    file: (ok: (f: File) => void) => ok(new File([content], name)),
  } as unknown as FileSystemEntry;
}

/** A fake dropped folder that hands out its entries in batches of 100, as Chrome does. */
function folderEntry(name: string, children: FileSystemEntry[]): FileSystemEntry {
  return {
    name, fullPath: `/${name}`, isFile: false, isDirectory: true,
    createReader: () => {
      let at = 0;
      return { readEntries: (ok: (e: FileSystemEntry[]) => void) => ok(children.slice(at, (at += 100))) };
    },
  } as unknown as FileSystemEntry;
}

/** A fake DataTransfer with the entries. */
function transfer(entries: FileSystemEntry[]): DataTransfer {
  return {
    items: entries.map((e) => ({ kind: 'file', webkitGetAsEntry: () => e, getAsFile: () => new File(['x'], e.name) })),
    files: [],
  } as unknown as DataTransfer;
}

/** The stored path of each file. */
function paths(dropped: DroppedFiles): string[] {
  return dropped.items.map((i) => (i.folder ? `${i.folder}/${i.file.name}` : i.file.name));
}

describe('dropped-files', () => {
  it('keeps the hierarchy of a dropped folder, its own name included', async () => {
    const pack = folderEntry('Pack', [fileEntry('a.png'), folderEntry('models', [fileEntry('b.glb'), folderEntry('tex', [fileEntry('c.png')])])]);
    const dropped = await DroppedFilesReader.read(transfer([pack, fileEntry('loose.png')]));
    expect(paths(dropped).sort()).toEqual(['Pack/a.png', 'Pack/models/b.glb', 'Pack/models/tex/c.png', 'loose.png']);
    expect(dropped.ignored).toBe(0);
  });

  it('reads folders with more files than one batch', async () => {
    const files = Array.from({ length: 250 }, (_, i) => fileEntry(`f${i}.png`));
    expect((await DroppedFilesReader.read(transfer([folderEntry('Many', files)]))).items.length).toBe(250);
  });

  it('leaves out hidden, system and empty files inside folders, and counts them', async () => {
    const pack = folderEntry('Pack', [fileEntry('.DS_Store'), fileEntry('Thumbs.db'), fileEntry('empty.txt', ''), folderEntry('.git', [fileEntry('x')]), fileEntry('a.png')]);
    const dropped = await DroppedFilesReader.read(transfer([pack]));
    expect(paths(dropped)).toEqual(['Pack/a.png']);
    expect(dropped.ignored).toBe(4);
  });

  it('goes on when a file cannot be read', async () => {
    const warn = spyOn(console, 'warn');
    const broken = { name: 'x.png', fullPath: '/x.png', isDirectory: false, file: (_: unknown, fail: (e: Error) => void) => fail(new Error('gone')) } as unknown as FileSystemEntry;
    const dropped = await DroppedFilesReader.read(transfer([folderEntry('Pack', [broken, fileEntry('y.png')])]));
    expect(paths(dropped)).toEqual(['Pack/y.png']);
    expect(dropped.ignored).toBe(1);
    expect(warn).toHaveBeenCalled();
  });

  it('takes the entries before the browser empties the drop', async () => {
    const data = transfer([folderEntry('Pack', [fileEntry('a.png')]), folderEntry('Other', [fileEntry('b.png')])]);
    const reading = DroppedFilesReader.read(data);
    (data.items as unknown as unknown[]).length = 0;
    expect(paths(await reading)).toEqual(['Pack/a.png', 'Other/b.png']);
  });

  it('uses the plain file list without the entries API', async () => {
    const data = { items: [], files: [new File(['x'], 'a.png')] } as unknown as DataTransfer;
    expect(paths(await DroppedFilesReader.read(data))).toEqual(['a.png']);
    expect(await DroppedFilesReader.read(null)).toEqual({ items: [], ignored: 0 });
    expect(DroppedFilesReader.loose([new File(['x'], 'b.png')])[0].folder).toBe('');
  });

  it('makes folder names the API accepts', () => {
    expect(DroppedFilesReader.safeFolderName('Rocks v1.2')).toBe('Rocks v1.2');
    expect(DroppedFilesReader.safeFolderName('a:b?')).toBe('a_b_');
    expect(DroppedFilesReader.safeFolderName('old..new')).toBe('old_new');
    expect(DroppedFilesReader.safeFolderName(' ')).toBe('_');
  });
});
