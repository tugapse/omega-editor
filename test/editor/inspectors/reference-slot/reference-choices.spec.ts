import { EntityBehaviour, SceneEntity } from 'omega-game-engine';
import { ReferenceChoices } from 'src/editor/inspectors/reference-slot/reference-choices';

class Lamp extends EntityBehaviour {
  constructor() {
    super();
    this._className = 'Lamp';
  }
}

function scene() {
  const house = new SceneEntity('House');
  const hall = new SceneEntity('Hall');
  const lamp = new SceneEntity('Ceiling lamp');
  hall.transform.setParent(house.transform);
  lamp.transform.setParent(hall.transform);
  lamp.addBehaviour(new Lamp());
  const gizmo = new SceneEntity('Gizmo');
  gizmo.transient = true;
  return { house, hall, lamp, gizmo, all: [house, hall, lamp, gizmo] };
}

describe('ReferenceChoices', () => {
  it('offers the scene entities with their parents, never transient ones', () => {
    const { all, lamp } = scene();
    const choices = ReferenceChoices.entities(all, { kind: 'entity' });
    expect(choices.map((c) => c.name)).toEqual(['House', 'Hall', 'Ceiling lamp']);
    expect(choices[2]).toEqual(jasmine.objectContaining({ id: lamp.uuid, where: 'House / Hall', value: lamp }));
  });

  it('offers only entities with the behaviour the field asks for', () => {
    const { all } = scene();
    expect(ReferenceChoices.entities(all, { kind: 'entity', behaviour: 'Lamp' }).map((c) => c.name)).toEqual(['Ceiling lamp']);
  });

  it('offers the prefabs as addresses, by name, with their folders', () => {
    const choices = ReferenceChoices.prefabs([
      { id: 'b', filename: 'Tree.prefab', virtualPath: 'Prefabs/Nature/Tree.prefab' },
      { id: 'c', filename: 'wall.png', virtualPath: 'Textures/wall.png' },
      { id: 'a', filename: 'Car.prefab', virtualPath: 'Car.prefab', assetType: 'prefab' },
    ]);
    expect(choices.map((c) => [c.name, c.where, c.value])).toEqual([
      ['Car', '', 'asset://a'],
      ['Tree', 'Prefabs/Nature', 'asset://b'],
    ]);
  });

  it('filters by every word, in the name or the place', () => {
    const { all } = scene();
    const choices = ReferenceChoices.entities(all, { kind: 'entity' });
    expect(ReferenceChoices.filter(choices, 'hall lamp').map((c) => c.name)).toEqual(['Ceiling lamp']);
    expect(ReferenceChoices.filter(choices, '  ').length).toBe(3);
  });

  it('reads the asset id of a prefab address', () => {
    expect(ReferenceChoices.assetId('asset://9f70#root')).toBe('9f70');
    expect(ReferenceChoices.assetId('Car.prefab')).toBeNull();
  });
});
