import { GateClock, RequestGate } from '../../../src/app/api/request-gate';

/** A clock the test moves by hand. */
class FakeClock implements GateClock {
  time = 0;
  private timers: Array<{ at: number; fn: () => void }> = [];

  now(): number {
    return this.time;
  }

  later(fn: () => void, ms: number): void {
    this.timers.push({ at: this.time + ms, fn });
  }

  advance(ms: number): void {
    this.time += ms;
    const due = this.timers.filter((t) => t.at <= this.time);
    this.timers = this.timers.filter((t) => t.at > this.time);
    due.forEach((t) => t.fn());
  }
}

describe('RequestGate', () => {
  it('runs up to the limit at once and queues the rest in order', () => {
    const gate = new RequestGate(2);
    const started: number[] = [];
    for (let i = 0; i < 4; i++) gate.enter(() => started.push(i));
    expect(started).toEqual([0, 1]);
    expect(gate.running).toBe(2);
    expect(gate.queued).toBe(2);

    gate.leave();
    expect(started).toEqual([0, 1, 2]);
    gate.leave();
    gate.leave();
    gate.leave();
    expect(started).toEqual([0, 1, 2, 3]);
    expect(gate.running).toBe(0);
    expect(gate.queued).toBe(0);
  });

  it('forgets a waiting task that was dropped', () => {
    const gate = new RequestGate(1);
    const started: string[] = [];
    gate.enter(() => started.push('a'));
    const b = () => started.push('b');
    gate.enter(b);
    gate.enter(() => started.push('c'));
    gate.drop(b);
    gate.leave();
    expect(started).toEqual(['a', 'c']);
  });

  it('starts at most perSecond tasks in any one second, then the rest as the second passes', () => {
    const clock = new FakeClock();
    const gate = new RequestGate(10, 3, clock);
    const started: number[] = [];
    for (let i = 0; i < 7; i++) gate.enter(() => started.push(i));
    expect(started).toEqual([0, 1, 2]);

    clock.advance(500);
    expect(started.length).toBe(3);
    clock.advance(500);
    expect(started).toEqual([0, 1, 2, 3, 4, 5]);
    clock.advance(1000);
    expect(started).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
