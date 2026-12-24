import { TestBed } from '@angular/core/testing';
import { Camera, CameraType, DirectionalLight, Light, PointLight, Scene, SceneEntity, SpotLight } from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { EntityInspector } from 'src/editor/inspectors/entity-inspector/entity-inspector';
import { SettingFields } from 'src/editor/inspectors/settings/setting-fields';
import { EntitySections } from 'src/editor/inspectors/entity-settings/entity-sections';
import { EntitySettings } from 'src/editor/inspectors/entity-settings/entity-settings';
import { EntityTarget } from 'src/editor/inspectors/entity-settings/entity-target';

describe('EntitySettings', () => {
  let el: HTMLElement, refresh: () => void;

  beforeEach(() => TestBed.configureTestingModule({ imports: [EntitySettings, EntityInspector], providers: testProviders }));

  const open = (entity: SceneEntity) => {
    const fixture = TestBed.createComponent(EntitySettings);
    fixture.componentRef.setInput('entity', entity);
    refresh = () => fixture.detectChanges();
    refresh();
    el = fixture.nativeElement;
  };
  const row = (name: string) => [...el.querySelectorAll<HTMLElement>('.row')].find((r) => r.textContent!.trim().startsWith(name));

  const kinds = { Camera: () => new Camera(), Light: () => new Light('l'), Directional: () => new DirectionalLight('l'), Point: () => new PointLight('l'), Spot: () => new SpotLight('l'), Scene: () => new Scene() };
  for (const [name, make] of Object.entries(kinds))
    it(`${name}: labels come from the catalog and every default fits its slider`, () => {
      const entity = make(), target = new EntityTarget(entity);
      open(entity);
      expect(el.querySelectorAll('.row').length).toBeGreaterThan(0);
      expect(el.innerHTML).not.toMatch(/(label|title|info|option)\.[a-z]/);
      for (const f of EntitySections.of(entity).flatMap((s) => SettingFields.of(s.fields, target))) {
        if (f.kind !== 'number') continue;
        const value = SettingFields.number(target, f);
        expect(value >= f.min && value <= f.max).withContext(`${f.at} = ${value}`).toBeTrue();
      }
    });

  it('a scene asks for its gravity only when it has its own', () => {
    const scene = new Scene();
    open(scene);
    expect(row('Gravity')).toBeUndefined();
    row('Its own gravity')!.querySelector('input')!.click();
    refresh();
    const y = row('Gravity')!.querySelectorAll('input')[1];
    y.value = '-1.62';
    y.dispatchEvent(new Event('change'));
    expect(scene.physics.over({ gravity: [0, -9.81, 0] }).gravity).toEqual([0, -1.62, 0]);
  });

  it('a camera asks for the field of view or for the height, not for both', () => {
    const camera = new Camera();
    open(camera);
    expect(row('Field of view')).toBeDefined();
    const select = el.querySelector('select')!;
    select.value = String(CameraType.ORTHOGRAPHIC);
    select.dispatchEvent(new Event('change'));
    refresh();
    expect(camera.cameraType).toBe(CameraType.ORTHOGRAPHIC);
    expect(row('Field of view')).toBeUndefined();
    expect(row('View height')).toBeDefined();
  });

  it('there is one main camera', () => {
    const scene = new Scene(), a = new Camera(), b = new Camera();
    scene.addEntity(a);
    scene.addEntity(b);
    new EntityTarget(a).set('isMain', true);
    new EntityTarget(b).set('isMain', true);
    expect([a.isMain, b.isMain]).toEqual([false, true]);
  });

  it('choosing a colour keeps the intensity of the light', () => {
    const light = new DirectionalLight('l'), before = light.color.a;
    open(light);
    const input = el.querySelector<HTMLInputElement>('input[type=color]')!;
    input.value = '#ff0000';
    input.dispatchEvent(new Event('input'));
    expect([light.color.r, light.color.g, light.color.a]).toEqual([1, 0, before]);
  });

  it('the light from all around has no intensity and no shadows', () => {
    open(new Light('l'));
    expect(el.querySelectorAll('.row').length).toBe(1);
  });

  it('the full light of a cone stays inside its edge', () => {
    const spot = new SpotLight('l'), target = new EntityTarget(spot);
    target.set('coneAngles.inner', 50);
    expect(spot.coneAngles.outer).toBe(50);
    target.set('coneAngles.outer', 10);
    expect(spot.coneAngles.inner).toBe(10);
  });

  it('a typed number that is no number, or under the least, is not taken', () => {
    const camera = new Camera();
    open(camera);
    const far = row('Far')!.querySelector('input')!;
    far.value = '';
    far.dispatchEvent(new Event('change'));
    expect([camera.farPlane, far.value]).toEqual([2000, '2000']);
    far.value = '-5';
    far.dispatchEvent(new Event('change'));
    expect(camera.farPlane).toBe(0.01);
  });

  it('the entity inspector still shows what a script adds to a camera', () => {
    class Drone extends Camera { battery = 5; }
    const fixture = TestBed.createComponent(EntityInspector);
    fixture.componentRef.setInput('targetEntity', new Drone());
    fixture.detectChanges();
    const keys = fixture.componentInstance.objectsToshow.map((p) => p.key);
    expect(keys).toContain('battery');
    expect(keys).not.toContain('fieldOfView');
  });
});
