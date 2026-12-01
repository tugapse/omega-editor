import { isEditorView, makeView, newerView } from './editor-view';

describe('editor-view', () => {
  it('makes and checks views', () => {
    const v = makeView([1, 2, 3], [0, 0, -5], new Date('2026-12-01T10:00:00Z'));
    expect(v.forward).toEqual([0, 0, -1]);
    expect(isEditorView(v)).toBeTrue();
    expect(isEditorView({ position: [0, 0], forward: [0, 0, 1], at: 'x' })).toBeFalse();
    expect(isEditorView({ position: [0, 0, 0], forward: [0, 0, 0], at: 'x' })).toBeFalse();
    expect(isEditorView(null)).toBeFalse();
  });

  it('picks the newer view', () => {
    const old = makeView([0, 0, 0], [0, 0, 1], new Date('2026-12-01T10:00:00Z'));
    const fresh = makeView([5, 0, 0], [0, 0, 1], new Date('2026-12-01T11:00:00Z'));
    expect(newerView(old, fresh)).toBe(fresh);
    expect(newerView(fresh, old)).toBe(fresh);
    expect(newerView(undefined, old)).toBe(old);
    expect(newerView({ bad: true }, null)).toBeNull();
  });
});
