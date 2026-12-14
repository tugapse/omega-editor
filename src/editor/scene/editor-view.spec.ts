import { isEditorView, makeView, newerView } from './editor-view';

/**
 * @description Tests the functionality of the editor-view module, ensuring views are correctly created,
 * identified, and that the newer view is selected when comparing two views.
 */
describe('editor-view', () => {
  /**
   * @description Tests the creation and validation of editor views.
   * @returns {void}
   */
  it('makes and checks views', () => {
    const v = makeView([1, 2, 3], [0, 0, -5], new Date('2026-12-01T10:00:00Z'));
    expect(v.forward).toEqual([0, 0, -1]);
    expect(isEditorView(v)).toBeTrue();
    expect(isEditorView({ position: [0, 0], forward: [0, 0, 1], at: 'x' })).toBeFalse();
    expect(isEditorView({ position: [0, 0, 0], forward: [0, 0, 0], at: 'x' })).toBeFalse();
    expect(isEditorView(null)).toBeFalse();
  });

  /**
   * @description Tests the logic for selecting the more recent view between two provided views.
   * @returns {void}
   */
  it('picks the newer view', () => {
    const old = makeView([0, 0, 0], [0, 0, 1], new Date('2026-12-01T10:00:00Z'));
    const fresh = makeView([5, 0, 0], [0, 0, 1], new Date('2026-12-01T11:00:00Z'));
    expect(newerView(old, fresh)).toBe(fresh);
    expect(newerView(fresh, old)).toBe(fresh);
    expect(newerView(undefined, old)).toBe(old);
    expect(newerView({ bad: true }, null)).toBeNull();
  });
});