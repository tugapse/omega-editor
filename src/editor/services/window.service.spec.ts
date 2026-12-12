import { WindowService } from './window.service';

class DummyComponent {}

describe('WindowService layers', () => {
  let service: WindowService;
  const open = () => service.open({ title: 't', iconName: 'i', footer: '', component: DummyComponent });
  const windows = () => {
    let list: { id: string; zIndex: number }[] = [];
    service.windows$.subscribe((w) => (list = w)).unsubscribe();
    return list;
  };

  beforeEach(() => (service = new WindowService()));

  it('stacks a raised layer above the open windows', () => {
    open();
    service.raiseLayer('panel');
    expect(service.layerZIndex('panel')!).toBeGreaterThan(windows()[0].zIndex);
  });

  it('puts a focused window back above the layer', () => {
    open();
    service.raiseLayer('panel');
    service.focus(windows()[0].id);
    expect(windows()[0].zIndex).toBeGreaterThan(service.layerZIndex('panel')!);
  });

  it('forgets a removed layer', () => {
    service.raiseLayer('panel');
    service.removeLayer('panel');
    expect(service.layerZIndex('panel')).toBeUndefined();
  });
});
