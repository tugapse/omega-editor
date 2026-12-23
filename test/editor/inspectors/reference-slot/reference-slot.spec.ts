import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntityBehaviour, Scene, SceneEntity } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { OMEGA_ASSET_DRAG_TYPE } from '@editor/assets/texture-refs';
import { OMEGA_ENTITY_DRAG_TYPE } from '@editor/assets/explorer/asset-drag';
import { ReferenceSlot, ReferenceValue } from 'src/editor/inspectors/reference-slot/reference-slot';
import { testProviders } from '../../../testing/test-providers';

class Lamp extends EntityBehaviour {
  constructor() {
    super();
    this._className = 'Lamp';
  }
}

describe('ReferenceSlot', () => {
  let fixture: ComponentFixture<ReferenceSlot>;
  let picked: ReferenceValue[];
  const scene = new Scene();
  const door = new SceneEntity('Door');
  const lamp = new SceneEntity('Lamp');
  lamp.addBehaviour(new Lamp());
  scene.addEntity(door);
  scene.addEntity(lamp);

  async function make(reference: { kind: 'entity' | 'prefab'; behaviour?: string }, value: unknown = null) {
    await TestBed.configureTestingModule({
      imports: [ReferenceSlot],
      providers: [...testProviders, { provide: EditorService, useValue: { scene } }],
    }).compileComponents();
    fixture = TestBed.createComponent(ReferenceSlot);
    fixture.componentRef.setInput('label', 'Target');
    fixture.componentRef.setInput('reference', reference);
    fixture.componentRef.setInput('value', value);
    picked = [];
    fixture.componentInstance.picked.subscribe((v) => picked.push(v));
    fixture.detectChanges();
  }

  const field = () => (fixture.nativeElement as HTMLElement).querySelector('.slot-field') as HTMLElement;

  function drop(type: string, data: string): DragEvent {
    const transfer = new DataTransfer();
    transfer.setData(type, data);
    const event = new DragEvent('drop', { dataTransfer: transfer, cancelable: true });
    field().dispatchEvent(event);
    return event;
  }

  it('shows what it holds, or what it takes', async () => {
    await make({ kind: 'entity', behaviour: 'Lamp' });
    expect(field().textContent).toContain('None (entity with Lamp)');
    fixture.componentRef.setInput('value', lamp);
    fixture.detectChanges();
    expect(field().textContent).toContain('Lamp');
  });

  it('takes an entity dropped from the scene tree, if it has the behaviour asked for', async () => {
    await make({ kind: 'entity', behaviour: 'Lamp' });
    spyOn(console, 'warn');
    drop(OMEGA_ENTITY_DRAG_TYPE, door.uuid);
    expect(picked).toEqual([]);
    drop(OMEGA_ENTITY_DRAG_TYPE, lamp.uuid);
    expect(picked).toEqual([lamp]);
  });

  it('takes a dropped prefab as its address, and refuses other assets', async () => {
    await make({ kind: 'prefab' });
    spyOn(console, 'warn');
    drop(OMEGA_ASSET_DRAG_TYPE, JSON.stringify({ id: 'img', name: 'wall.png', type: 'image' }));
    drop(OMEGA_ASSET_DRAG_TYPE, JSON.stringify({ id: 'car', name: 'Car.prefab', type: 'prefab' }));
    expect(picked).toEqual(['asset://car']);
  });

  it('opens a search of the scene, and picks the first match with Enter', async () => {
    await make({ kind: 'entity' });
    field().click();
    fixture.detectChanges();
    const items = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.picker-item .item-name')].map((e) => e.textContent);
    expect(items).toEqual(['Door', 'Lamp']);
    const search = (fixture.nativeElement as HTMLElement).querySelector('.picker-search') as HTMLInputElement;
    search.value = 'lam';
    search.dispatchEvent(new Event('input'));
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(picked).toEqual([lamp]);
  });

  it('clears with ✕', async () => {
    await make({ kind: 'entity' }, door);
    ((fixture.nativeElement as HTMLElement).querySelector('.slot-clear') as HTMLElement).click();
    expect(picked).toEqual([null]);
  });
});
