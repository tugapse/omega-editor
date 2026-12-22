import { FrameList } from 'src/editor/inspectors/sprite-animator-inspector/frame-list';

describe('FrameList', () => {
  it('reads numbers and ranges, up or down', () => {
    expect(FrameList.parse('0-3, 6 4')).toEqual([0, 1, 2, 3, 6, 4]);
    expect(FrameList.parse('5-3')).toEqual([5, 4, 3]);
  });

  it('refuses what is not a list of frames', () => {
    expect(FrameList.parse('')).toBeNull();
    expect(FrameList.parse('a, 2')).toBeNull();
    expect(FrameList.parse('0-99999')).toBeNull();
  });

  it('writes runs of three or more as ranges', () => {
    expect(FrameList.format([0, 1, 2, 3, 6, 7, 9])).toBe('0-3, 6, 7, 9');
    expect(FrameList.parse(FrameList.format([4, 5, 6, 1]))).toEqual([4, 5, 6, 1]);
  });
});
