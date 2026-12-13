import { fakeAsync, tick } from '@angular/core/testing';
import { SceneLoadWatchdog } from './scene-load-watchdog';

describe('SceneLoadWatchdog', () => {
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

  it('does not call back once disarmed', fakeAsync(() => {
    let fired = 0;
    const dog = new SceneLoadWatchdog(1000, () => fired++);
    dog.arm();
    dog.disarm();
    tick(2000);
    expect(fired).toBe(0);
  }));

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
