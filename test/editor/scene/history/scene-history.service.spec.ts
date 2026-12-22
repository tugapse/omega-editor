import { SceneHistoryService } from 'src/editor/scene/history/scene-history.service';

/**
 * @description Tests the functionality of the SceneHistoryService, ensuring that undo/redo operations
 * function correctly in sequence, that new actions correctly discard the redo history, and that
 * history is cleared upon an error during an undo operation.
 */
describe('SceneHistoryService', () => {
  /**
   * @description Tests the core functionality of undoing and redoing actions in the correct sequence.
   * It verifies that the log reflects the correct sequence of undo and redo calls and checks the state
   * of canUndo/canRedo after the operations.
   * @async
   */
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

  /**
   * @description Tests that when a new action is recorded after an undo, the ability to redo previous actions is lost.
   * @async
   */
  it('drops what was undone when something new is done', async () => {
    const h = new SceneHistoryService();
    h.record({ label: 'a', undo: () => {}, redo: () => {} });
    await h.undo();
    h.record({ label: 'b', undo: () => {}, redo: () => {} });
    expect(h.canRedo()).toBeFalse();
  });

  /**
   * @description Tests that if an undo operation throws an error, the history state is cleared,
   * preventing further undo/redo operations.
   * @async
   */
  it('clears itself when a step fails', async () => {
    const h = new SceneHistoryService();
    h.record({ label: 'a', undo: () => {}, redo: () => {} });
    h.record({ label: 'b', undo: () => { throw new Error('gone'); }, redo: () => {} });
    await expectAsync(h.undo()).toBeRejected();
    expect(h.canUndo()).toBeFalse();
  });
});