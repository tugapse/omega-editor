import { SceneHistoryService } from './scene-history.service';

describe('SceneHistoryService', () => {
  it('undoes and redoes in order', async () => {
    const h = new SceneHistoryService();
    const log: string[] = [];
    h.record({ label: 'a', undo: () => void log.push('undo a'), redo: () => void log.push('redo a') });
    h.record({ label: 'b', undo: () => void log.push('undo b'), redo: () => void log.push('redo b') });
    await h.undo();
    await h.undo();
    await h.redo();
    expect(log).toEqual(['undo b', 'undo a', 'redo a']);
    expect(h.canUndo()).toBeTrue();
    expect(h.canRedo()).toBeTrue();
  });

  it('drops what was undone when something new is done', async () => {
    const h = new SceneHistoryService();
    h.record({ label: 'a', undo: () => {}, redo: () => {} });
    await h.undo();
    h.record({ label: 'b', undo: () => {}, redo: () => {} });
    expect(h.canRedo()).toBeFalse();
  });

  it('clears itself when a step fails', async () => {
    const h = new SceneHistoryService();
    h.record({ label: 'a', undo: () => {}, redo: () => {} });
    h.record({ label: 'b', undo: () => { throw new Error('gone'); }, redo: () => {} });
    await expectAsync(h.undo()).toBeRejected();
    expect(h.canUndo()).toBeFalse();
  });
});
