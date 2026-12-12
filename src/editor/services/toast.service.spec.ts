import { fakeAsync, tick } from '@angular/core/testing';
import { TOAST_DURATION, ToastService } from './toast.service';

describe('ToastService', () => {
  it('shows a message and hides it after the duration', fakeAsync(() => {
    const toast = new ToastService();
    toast.show('Copied');
    expect(toast.message()).toBe('Copied');
    tick(TOAST_DURATION);
    expect(toast.message()).toBeNull();
  }));

  it('keeps a message with duration 0 until the next one', fakeAsync(() => {
    const toast = new ToastService();
    toast.show('Saving...', 0);
    tick(TOAST_DURATION * 2);
    expect(toast.message()).toBe('Saving...');
    toast.show('Saved');
    expect(toast.message()).toBe('Saved');
  }));
});
