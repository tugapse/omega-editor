import { TestBed } from '@angular/core/testing';
import { SceneEntity, WaterVolumeBehaviour } from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { WATER_VOLUME_SECTIONS } from 'src/editor/inspectors/water-inspector/water-fields';
import { WaterVolumeInspector } from 'src/editor/inspectors/water-inspector/water-volume-inspector';

describe('WaterVolumeInspector', () => {
  let volume: WaterVolumeBehaviour, el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [WaterVolumeInspector], providers: testProviders });
    const entity = new SceneEntity('Pool water');
    volume = new WaterVolumeBehaviour();
    entity.addBehaviour(volume);
    const fixture = TestBed.createComponent(WaterVolumeInspector);
    fixture.componentRef.setInput('volume', volume);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('shows every setting, with a label from the catalog', () => {
    const fields = WATER_VOLUME_SECTIONS.flatMap((s) => s.fields);
    expect(el.querySelectorAll('input[type=range]').length).toBe(fields.filter((f) => f.kind === 'number').length);
    expect(el.querySelectorAll('input[type=color]').length).toBe(2);
    expect(el.textContent).not.toMatch(/(label|title|info)\./);
  });

  it('names the global its level is given as', () => {
    const input = el.querySelector('input[type=text]') as HTMLInputElement;
    input.value = 'pool_level';
    input.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('input'));
    expect(volume.levelGlobal).toBe('pool_level');
  });
});
