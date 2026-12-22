import { fakeAsync, tick } from '@angular/core/testing';
import { TOAST_DURATION, ToastService } from 'src/editor/shell/toast/toast.service';

/**
 * @description Tests the functionality of the ToastService to ensure messages are displayed
 * and automatically dismissed after a set duration, or remain visible if a zero duration is specified.
 */
describe('ToastService', () => {
  /**
   * @description Tests that a message is shown and subsequently hidden after the defined TOAST_DURATION.
   * @param {void} fakeAsync - The fake asynchronous testing environment.
   * @returns {void}
   */
  it('shows a message and hides it after the duration', fakeAsync(() => {
    const toast = new ToastService();
    toast.show('Copied');
    expect(toast.message()).toBe('Copied');
    tick(TOAST_DURATION);
    expect(toast.message()).toBeNull();
  }));

  /**
   * @description Tests that a message with a duration of 0 persists until a subsequent message is shown.
   * @param {void} fakeAsync - The fake asynchronous testing environment.
   * @returns {void}
   */
  it('keeps a message with duration 0 until the next one', fakeAsync(() => {
    const toast = new ToastService();
    toast.show('Saving...', 0);
    tick(TOAST_DURATION * 2);
    expect(toast.message()).toBe('Saving...');
    toast.show('Saved');
    expect(toast.message()).toBe('Saved');
  }));
});