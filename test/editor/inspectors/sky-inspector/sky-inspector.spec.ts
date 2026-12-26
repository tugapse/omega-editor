import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DirectionalLight, Scene, SceneEntity, SkyboxRenderer, SkyboxShader, SunBehaviour } from 'omega-game-engine';
import { TextureRefs } from '@editor/assets/texture-refs';
import { testProviders } from '../../../testing/test-providers';
import { PanoramaSlot } from 'src/editor/inspectors/sky-inspector/panorama-slot/panorama-slot';
import { SkyInspector } from 'src/editor/inspectors/sky-inspector/sky-inspector';
import { SKY_FIELDS, SKY_SECTIONS } from 'src/editor/inspectors/sky-inspector/sky-fields';
import { SKY_PRESETS } from 'src/editor/inspectors/sky-inspector/sky-presets';
import { SkyTarget } from 'src/editor/inspectors/sky-inspector/sky-target';

/** A context that takes every call and draws nothing: the tests' browser has no WebGL. */
const fakeGl = () => new Proxy({}, { get: (_, name) => (/^[A-Z0-9_]+$/.test(String(name)) ? 1 : name === 'checkFramebufferStatus' ? () => 1 : () => ({})) }) as WebGL2RenderingContext;

describe('SkyInspector', () => {
  let scene: Scene, light: DirectionalLight, sky: SkyboxRenderer, fixture: ComponentFixture<SkyInspector>, el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SkyInspector], providers: testProviders });
    const gl = fakeGl(), entity = new SceneEntity('Sky');
    scene = new Scene();
    light = new DirectionalLight('Light');
    sky = new SkyboxRenderer(gl);
    scene.setGlRenderingContext(gl);
    entity.addBehaviour(sky);
    scene.addEntity(light);
    scene.addEntity(entity);
    sky.material.atmosphere = true;
  });

  const open = () => {
    fixture = TestBed.createComponent(SkyInspector);
    fixture.componentRef.setInput('sky', sky);
    fixture.detectChanges();
    el = fixture.nativeElement;
  };
  const preset = (name: string) => {
    (el.querySelectorAll('.preset')[SKY_PRESETS.findIndex((p) => p.label === `option.${name}`)] as HTMLElement).click();
    fixture.detectChanges();
  };
  const pick = (mode: string) => {
    const select = el.querySelector('select')!;
    select.value = mode;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  const titles = () => [...el.querySelectorAll('h5')].map((h) => h.textContent);
  const shader = () => sky.shader as SkyboxShader;

  it('shows labels from the catalog, in every mode', () => {
    open();
    for (const mode of ['atmosphere', 'colors', 'picture']) {
      pick(mode);
      expect(el.querySelectorAll('input[type=range]').length).withContext(mode).toBeGreaterThan(0);
      expect(el.textContent).not.toMatch(/(label|title|info|option)\./);
    }
  });

  it('with no day cycle, a preset places the light and the sky keeps its settings', () => {
    open();
    expect(titles()).toEqual(['Sun', 'Moon', 'Clouds', 'Stars', 'Light']);
    preset('sunset');
    expect(light.direction[1]).toBeLessThan(0);
    expect(light.direction[1]).toBeGreaterThan(-0.1);
    expect(light.color.r).toBeGreaterThan(light.color.b);
    expect([shader().clouds.useClouds, shader().stars.useStars]).toEqual([true, true]);
    preset('clear');
    expect(light.direction[1]).toBeLessThan(-0.5);
    expect([shader().clouds.useClouds, shader().stars.useStars]).toEqual([false, false]);
    preset('night');
    expect(light.color.a).toBeCloseTo(0.1, 5);
    expect(shader().moon.moonDirection.y).toBeGreaterThan(0);
  });

  it('with a day cycle, a preset sets the time there and the rest in the sky', () => {
    const sun = new SunBehaviour();
    light.addBehaviour(sun);
    open();
    expect(el.textContent).toContain('"Light"');
    preset('night');
    expect(sun.dayCycleSettings.timeOfDay.value).toBe(22);
    preset('storm');
    expect([shader().clouds.useClouds, shader().clouds.wheatherCondition, shader().stars.useStars]).toEqual([true, 0.95, true]);
  });

  it('finds every setting it shows in the sky, and keeps the kind of its value', () => {
    open();
    const target = new SkyTarget(sky), fields = [...SKY_FIELDS, ...SKY_SECTIONS.flatMap((s) => s.fields)];
    for (const { at } of fields) expect(target.has(at)).withContext(at).toBeTrue();
    target.set('moon.moonEnableRotation', false);
    expect(shader().moon.moonEnableRotation).toBe(0); // a number, or it would not be read back
  });

  it('softens the edges of flat clouds only', () => {
    shader().clouds.useClouds = shader().clouds.volumetric = true;
    open();
    const shown = () => el.textContent!.includes('Edge softness');
    expect(shown()).toBeFalse();
    pick('colors'); // no volume there
    expect(shown()).toBeTrue();
    pick('atmosphere');
    shader().clouds.volumetric = false;
    fixture.componentRef.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(shown()).toBeTrue();
  });

  it('a picture is chosen, left for another kind and found again', () => {
    open();
    pick('picture');
    expect(el.querySelector('editor-panorama-slot')).toBeTruthy();
    fixture.componentInstance.setPicture('asset://sky');
    pick('colors');
    expect(sky.material.panorama).toBe('');
    pick('picture');
    expect([sky.material.panorama, sky.material.atmosphere]).toEqual(['asset://sky', false]);
  });

  it('takes .hdr files for skies, and not for textures', () => {
    const file = { name: 'sky.HDR', type: 'raw', mimeType: 'image/vnd.radiance' };
    expect([PanoramaSlot.isPicture(file), TextureRefs.isTexture(file)]).toEqual([true, false]);
    expect(PanoramaSlot.isPicture({ name: 'walk.fbx' })).toBeFalse();
  });
});
