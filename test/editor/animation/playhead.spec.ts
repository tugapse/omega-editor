import { Playhead } from 'src/editor/animation/playback/playhead';

describe('Playhead', () => {
  it('knows the exact time while the signal follows a few times a second', () => {
    const head = new Playhead();
    head.advance(0.01, 1000);
    head.advance(0.05, 1040);
    expect([head.at, head.time()]).toEqual([0.05, 0.01]);
    head.advance(0.11, 1100);
    expect(head.time()).toBe(0.11);
  });

  it('tells a jump at once, and the frame after it', () => {
    const head = new Playhead();
    head.advance(0.5, 1000);
    head.jump(0.2);
    expect([head.at, head.time()]).toEqual([0.2, 0.2]);
    head.advance(0.21, 1005);
    expect(head.time()).toBe(0.21);
  });
});
