import { RequestGate } from '../../../src/app/api/request-gate';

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
});
