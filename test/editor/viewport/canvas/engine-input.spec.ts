import { Engine, Input, InputFrame, Keybord } from 'omega-game-engine';
import { EngineInput } from 'src/editor/viewport/canvas/engine-input';

describe('EngineInput', () => {
  let canvas: HTMLCanvasElement, input: EngineInput;
  const key = (type: string) => canvas.dispatchEvent(new KeyboardEvent(type, { key: 'k' }));

  beforeEach(() => {
    canvas = document.createElement('canvas');
    document.body.append(canvas);
    input = new EngineInput(canvas);
  });

  afterEach(() => {
    key('keyup');
    InputFrame.clear();
    canvas.remove();
  });

  it('hears the canvas through the engine the scripts bring, once the first is gone', () => {
    const first = new Engine(), second = new Engine();
    input.listen(first);
    first.destroy();
    input.listen(second);
    key('keydown');
    expect(Keybord.isKeyDown('k')).toBeTrue();
  });

  it('has only one engine hear it, and keeps the focus', () => {
    const first = new Engine(), second = new Engine(), destroyed = jasmine.createSpy('destroy');
    input.listen(first);
    first['scene'] = { destroy: destroyed } as never;
    canvas.focus();
    input.listen(second);
    expect(second.isFocused).toBeTrue();
    canvas.blur();
    expect([first.isFocused, second.isFocused]).toEqual([true, false]);
    expect(destroyed).not.toHaveBeenCalled();
  });

  it('leaves the frame\'s keys to the editor\'s tools, and reads the actions only while playing', () => {
    const engine = new Engine(), read = spyOn(Input, 'update');
    input.listen(engine);
    key('keydown');
    input.update(engine, 0.016, false);
    expect(read).not.toHaveBeenCalled();
    expect(Keybord.isKeyPressed('k')).toBeTrue();
    input.update(engine, 0.016, true);
    expect(read).toHaveBeenCalledTimes(1);
    expect(engine.autoUpdateInput).toBeTrue();
  });
});
