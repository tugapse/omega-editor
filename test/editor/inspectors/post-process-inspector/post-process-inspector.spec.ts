import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ColorTableImage, EngineQuality, POST_EFFECTS, PostProcessVolume, PostQuality, SceneEntity } from 'omega-game-engine';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { VolumeEntities } from '@editor/scene/entities/volume-entities';
import { SceneIcons } from '@editor/viewport/scene-editor/scene-icons';
import { VolumeIcons } from '@editor/viewport/scene-editor/volume-icons';
import { ViewQuality } from '@editor/quality/view-quality';
import { testProviders } from '../../../testing/test-providers';
import { PostProcessInspector } from 'src/editor/inspectors/post-process-inspector/post-process-inspector';
import { ColorTableFile } from 'src/editor/inspectors/post-process-inspector/color-table-file';
import { MOOD_EFFECTS, READY_LOOKS, ReadyLooks } from 'src/editor/inspectors/post-process-inspector/ready-looks';

describe('PostProcessInspector', () => {
  let entity: SceneEntity, volume: PostProcessVolume, el: HTMLElement;
  let refresh: () => void, fixture: ComponentFixture<PostProcessInspector>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PostProcessInspector], providers: testProviders });
    entity = VolumeEntities.create('Post', true);
    volume = entity.getBehaviour(PostProcessVolume)!;
    fixture = TestBed.createComponent(PostProcessInspector);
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
    for (const name of POST_EFFECTS) volume[name].enabled = true;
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
    volume.occlusion.enabled = true;
    for (const look of READY_LOOKS) {
      ReadyLooks.apply(volume, look);
      const on = MOOD_EFFECTS.filter((e) => volume[e].enabled);
      expect(on.sort()).toEqual((Object.keys(look.effects) as typeof on).sort());
    }
    expect([volume.isGlobal, volume.priority, volume.occlusion.enabled]).toEqual([false, 7, true]);
  });

  it('a look leaves nothing of the one before', () => {
    const [glow, film] = READY_LOOKS;
    ReadyLooks.apply(volume, film);
    volume.bloom.threshold = 4;
    ReadyLooks.apply(volume, glow);
    expect(volume.bloom.threshold).not.toBe(4);
    expect(volume.bloom.intensity).toBe(0.8);
  });

  it('starts a colour table from one that changes nothing', () => {
    const { size, data } = ColorTableImage.read(ColorTableFile.neutral(), ColorTableFile.width, ColorTableFile.height)!;
    const at = (r: number, g: number, b: number) => Array.from(data.slice((r + g * size + b * size * size) * 4).slice(0, 3));
    expect(size).toBe(32);
    expect([at(31, 0, 0), at(0, 31, 0), at(0, 0, 31), at(31, 31, 31)]).toEqual([[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]]);
  });

  it('says so when the image is not a colour table', async () => {
    const canvas = document.createElement('canvas');
    const choose = async (width: number, height: number) => {
      Object.assign(canvas, { width, height });
      volume.colorTable.enabled = true;
      refresh();
      const slot = fixture.debugElement.query(By.directive(TextureSlot));
      slot.triggerEventHandler('textureSelected', { uri: canvas.toDataURL() });
      await new Promise((r) => setTimeout(r, 150));
      refresh();
      return !!el.querySelector('.warn');
    };
    expect(await choose(100, 50)).toBeTrue();
    expect(await choose(256, 16)).toBeFalse();
    expect(volume.colorTable.texture).toContain('data:image/png');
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
