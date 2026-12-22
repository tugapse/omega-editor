import { fakeAsync, tick } from '@angular/core/testing';
import { SceneLoadWatchdog } from 'src/editor/core/scene-load-watchdog';

/**
 * @description Tests the SceneLoadWatchdog class functionality using fakeAsync for time control.
 * This suite verifies that the watchdog correctly triggers after the specified timeout,
 * respects disarming, and resets its timer upon re-arming.
 */
describe('SceneLoadWatchdog', () => {
  /**
   * @description Tests that the callback fires exactly once after the specified timeout period.
   * It verifies that the callback does not fire before the timeout and fires exactly once
   * immediately after the timeout completes.
   */
  it('calls back once the time is up', fakeAsync(() => {
    let fired = 0;
    const dog = new SceneLoadWatchdog(1000, () => fired++);
    dog.arm();
    tick(999);
    expect(fired).toBe(0);
    tick(1);
    expect(fired).toBe(1);
    expect(dog.armed).toBeFalse();
  }));

  /**
   * @description Tests that the callback does not fire if the watchdog is disarmed before the timeout.
   */
  it('does not call back once disarmed', fakeAsync(() => {
    let fired = 0;
    const dog = new SceneLoadWatchdog(1000, () => fired++);
    dog.arm();
    dog.disarm();
    tick(2000);
    expect(fired).toBe(0);
  }));

  /**
   * @description Tests that the watchdog resets its internal timer when it is armed again
   * after having previously timed out or been partially timed.
   */
  it('starts over when armed again', fakeAsync(() => {
    let fired = 0;
    const dog = new SceneLoadWatchdog(1000, () => fired++);
    dog.arm();
    tick(600);
    dog.arm();
    tick(600);
    expect(fired).toBe(0);
    tick(400);
    expect(fired).toBe(1);
  }));
});