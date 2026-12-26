import { TestBed } from '@angular/core/testing';
import { EngineQuality, PostProcessVolume, PostQuality, SceneEntity } from 'omega-game-engine';
import { VolumeEntities } from '@editor/scene/entities/volume-entities';
import { SceneIcons } from '@editor/viewport/scene-editor/scene-icons';
import { VolumeIcons } from '@editor/viewport/scene-editor/volume-icons';
import { ViewQuality } from '@editor/quality/view-quality';
import { testProviders } from '../../../testing/test-providers';
import { PostProcessInspector } from 'src/editor/inspectors/post-process-inspector/post-process-inspector';
import { READY_LOOKS, ReadyLooks } from 'src/editor/inspectors/post-process-inspector/ready-looks';

describe('PostProcessInspector', () => {
  let entity: SceneEntity, volume: PostProcessVolume, el: HTMLElement;
  let refresh: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PostProcessInspector], providers: testProviders });
    entity = VolumeEntities.create('Post', true);
    volume = entity.getBehaviour(PostProcessVolume)!;
    const fixture = TestBed.createComponent(PostProcessInspector);
    fixture.componentRef.setInput('volume', volume);
    refresh = () => fixture.detectChanges();
    refresh();
    el = fixture.nativeElement;
  });

  afterEach(() => {
    ViewQuality.hideEffects(false);
    ViewQuality.setPreview({});
  });

  it('shows the settings of the effects that are on, each with a text from the catalog', () => {
    const colors = () => el.querySelectorAll('input[type=color]').length;
    expect(colors()).toBe(2);
    volume.grading.enabled = volume.aberration.enabled = volume.grain.enabled = true;
    volume.isGlobal = false;
    refresh();
    expect(colors()).toBe(5);
    expect(el.textContent).not.toMatch(/(label|title|info|option|button)\./);
    const hints = Array.from(el.querySelectorAll('[title]')).map((e) => (e as HTMLElement).title);
    expect(hints.filter((h) => /^info\./.test(h))).toEqual([]);
  });

  it('every ready-made look turns on its effects and off the others, and leaves the volume where it counts', () => {
    volume.isGlobal = false;
    volume.priority = 7;
    for (const look of READY_LOOKS) {
      ReadyLooks.apply(volume, look);
      const on = (['bloom', 'grading', 'vignette', 'aberration', 'grain'] as const).filter((e) => volume[e].enabled);
      expect(on.sort()).toEqual((Object.keys(look.effects) as typeof on).sort());
    }
    expect([volume.isGlobal, volume.priority]).toEqual([false, 7]);
  });

  it('a look leaves nothing of the one before', () => {
    const [glow, film] = READY_LOOKS;
    ReadyLooks.apply(volume, film);
    volume.bloom.threshold = 4;
    ReadyLooks.apply(volume, glow);
    expect(volume.bloom.threshold).not.toBe(4);
    expect(volume.bloom.intensity).toBe(0.8);
  });

  it('says so when the view is drawn without all of the effects', () => {
    expect(el.querySelector('.warn')).toBeNull();
    ViewQuality.hideEffects(true);
    refresh();
    expect(EngineQuality.host.postEffects).toBe(PostQuality.Off);
    expect(el.querySelector('.warn')).not.toBeNull();
    ViewQuality.setPreview({ postEffects: PostQuality.Light });
    expect(EngineQuality.host.postEffects).toBe(PostQuality.Off);
    ViewQuality.hideEffects(false);
    expect(EngineQuality.host.postEffects).toBe(PostQuality.Light);
  });

  it('has an icon, and only the one for a place has a box', () => {
    expect(SceneIcons.has(entity)).toBeTrue();
    expect(VolumeIcons.reach(entity)).toEqual([]);
    const area = VolumeEntities.create('Area', false);
    area.transform.setLocalPosition(3, 0, 0);
    area.transform.updateMatrices();
    const x = VolumeIcons.reach(area).flatMap((l) => l.points.map((p) => p[0]));
    expect([Math.min(...x), Math.max(...x)]).toEqual([-2, 8]);
  });
});
