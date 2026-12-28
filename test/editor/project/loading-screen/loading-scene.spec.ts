import { LoadingScene } from 'src/editor/project/loading-screen/loading-scene';

describe('LoadingScene', () => {
  const parts = (picture: string): any[] => JSON.parse(JSON.stringify(LoadingScene.file('Loading', picture)))['objects'];
  const has = (objects: any[], name: string) => objects.filter((o) => o.behaviours?.some((b: any) => b.className === name));

  it('has a camera, a canvas with a picture, and a bar and a text that follow the loading', () => {
    const objects = parts('asset://1');
    expect(objects.filter((o) => o.className === 'Camera').length).toBe(1);
    expect([has(objects, 'UiCanvas').length, has(objects, 'UiPanel').length, has(objects, 'UiImage').length]).toEqual([1, 1, 1]);
    const follow = has(objects, 'LoadingProgressBehaviour');
    expect(follow.length).toBe(2);
    expect([has(follow, 'UiProgress').length, has(follow, 'UiText').length]).toEqual([1, 1]);
    const says = follow.flatMap((o) => o.behaviours).filter((b: any) => b.className === 'LoadingProgressBehaviour').map((b: any) => b.text);
    expect(says).toContain('Loading {percent}%');
    expect(JSON.stringify(has(objects, 'UiImage'))).toContain('asset://1');
  });

  it('does without a picture', () => {
    expect(has(parts(''), 'UiImage').length).toBe(0);
  });
});
