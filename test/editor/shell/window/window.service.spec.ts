import { WindowService } from 'src/editor/shell/window/window.service';

/**
 * @class DummyComponent
 * @description A placeholder component used for testing purposes.
 */
class DummyComponent {}

/**
 * @description Tests the layering and focus logic of the WindowService.
 * This suite verifies how layers and focused windows interact regarding their Z-indices.
 * @test
 */
describe('WindowService layers', () => {
  let service: WindowService;
  /**
   * @description Helper function to open a new window instance for testing.
   * @returns {void}
   */
  const open = () => service.open({ title: 't', iconName: 'i', footer: '', component: DummyComponent });
  /**
   * @description Retrieves the current list of windows managed by the service.
   * @returns {Array<{id: string; zIndex: number}>} The list of windows.
   */
  const windows = () => {
    let list: { id: string; zIndex: number }[] = [];
    service.windows$.subscribe((w) => (list = w)).unsubscribe();
    return list;
  };

  /**
   * @beforeEach
   * @description Sets up a fresh instance of WindowService before each test.
   */
  beforeEach(() => (service = new WindowService()));

  /**
   * @it
   * @description Verifies that a newly raised layer is placed above all currently open windows.
   * @returns {void}
   */
  it('stacks a raised layer above the open windows', () => {
    open();
    service.raiseLayer('panel');
    expect(service.layerZIndex('panel')!).toBeGreaterThan(windows()[0].zIndex);
  });

  /**
   * @it
   * @description Verifies that focusing a window moves it above any existing raised layers.
   * @returns {void}
   */
  it('puts a focused window back above the layer', () => {
    open();
    service.raiseLayer('panel');
    service.focus(windows()[0].id);
    expect(windows()[0].zIndex).toBeGreaterThan(service.layerZIndex('panel')!);
  });

  /**
   * @it
   * @description Confirms that removing a layer correctly removes its Z-index tracking.
   * @returns {void}
   */
  it('forgets a removed layer', () => {
    service.raiseLayer('panel');
    service.removeLayer('panel');
    expect(service.layerZIndex('panel')).toBeUndefined();
  });

  it('opens one window per thing shown and brings it to the front', () => {
    const script = (path: string) =>
      service.openOnceWhere(
        { title: path, iconName: 'i', footer: '', component: DummyComponent, inputs: { path } },
        (w) => w.inputs?.['path'] === path,
      );
    script('a.ts');
    script('b.ts');
    script('a.ts');
    const list = windows();
    expect(list.length).toBe(2);
    expect(list[0].zIndex).toBeGreaterThan(list[1].zIndex);
  });

  it('minimizes a window, gives the focus to the next one, and focus brings it back', () => {
    let active: string | null = null;
    service.activeWindowId$.subscribe((id) => (active = id));
    open();
    open();
    const [first, second] = windows().map((w) => w.id);
    service.minimize(second);
    expect(active as string | null).toBe(first);
    expect([service.count, service.hasMinimized, service.hasVisible]).toEqual([2, true, true]);
    service.minimize(first);
    expect(active).toBeNull();
    expect(service.hasVisible).toBeFalse();
    service.focus(second);
    expect(active as string | null).toBe(second);
    service.close(second);
    expect(active).withContext('a minimized window does not take the focus').toBeNull();
  });

  it('brings a minimized window back instead of opening it twice', () => {
    const config = { title: 't', iconName: 'i', footer: '', component: DummyComponent };
    service.openOnce(config);
    service.minimize(windows()[0].id);
    service.openOnce(config);
    expect(service.count).toBe(1);
    expect(service.hasMinimized).toBeFalse();
  });
});
