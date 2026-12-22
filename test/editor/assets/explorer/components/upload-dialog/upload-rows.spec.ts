import { UploadRows } from 'src/editor/assets/explorer/components/upload-dialog/upload-rows';

/** A row for a file in a folder. */
function row(id: number, name: string, folder = '') {
  return UploadRows.create(id, { file: new File(['x'], name), folder });
}

const ROOT = { folder: '', sortByType: true };

describe('upload-rows', () => {
  it('sorts loose files by type at the root, and keeps the place of files from a folder', () => {
    expect(UploadRows.destination(row(1, 'a.png'), ROOT)).toBe('Textures');
    expect(UploadRows.destination(row(1, 'a.png', 'Pack/ui'), ROOT)).toBe('Pack/ui');
    expect(UploadRows.destination(row(1, 'a.png', 'Pack/ui'), { folder: 'Art', sortByType: true })).toBe('Art/Pack/ui');
    expect(UploadRows.destination(row(1, 'a.png'), { folder: 'Art', sortByType: true })).toBe('Art');
  });

  it('names a TIFF after the PNG it becomes', () => {
    const tiff = row(1, 'Rock.tif');
    expect([tiff.name, tiff.fromTiff]).toEqual(['Rock.png', true]);
    expect(UploadRows.destination(tiff, ROOT)).toBe('Textures');
    expect([...UploadRows.conflicting([row(0, 'rock.png'), tiff], ROOT, () => [])]).toEqual([1]);
  });

  it('finds names taken in the project, without case', () => {
    const names = (folder: string) => (folder === 'Pack' ? ['A.png'] : []);
    const ids = UploadRows.conflicting([row(1, 'a.png', 'Pack'), row(2, 'a.png', 'Pack/sub')], ROOT, names);
    expect([...ids]).toEqual([1]);
  });

  it('marks the later of two rows with the same name, unless the first will not be stored', () => {
    const first = row(1, 'a.png', 'Pack');
    const second = row(2, 'a.png', 'Pack');
    expect([...UploadRows.conflicting([first, second], ROOT, () => [])]).toEqual([2]);
    expect([...UploadRows.conflicting([{ ...first, state: 'error' }, second], ROOT, () => [])]).toEqual([]);
  });
});
