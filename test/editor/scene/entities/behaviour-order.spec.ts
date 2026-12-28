import { TestBed } from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { AudioEmitterBehaviour, ColliderBehaviour, EntityBehaviour, RotateBehaviour, SceneEntity, TerrainBehaviour, TerrainGrassBehaviour } from 'omega-game-engine';
import { EditorService } from 'src/editor/core/editor.service';
import { BehaviourOrderService } from 'src/editor/scene/entities/behaviour-order.service';
import { SceneHistoryService } from 'src/editor/scene/history/scene-history.service';

describe('BehaviourOrderService', () => {
  /** An entity with these behaviours, and what moves them; the terrain ones are not started. */
  function entityWith(...behaviours: EntityBehaviour[]) {
    const entity = new SceneEntity('Entity');
    for (const b of behaviours) {
      b.parent = entity;
      entity.behaviours.push(b);
    }
    const scene = { objects: [entity] };
    TestBed.configureTestingModule({ providers: [{ provide: EditorService, useValue: { scene, onSceneUpdated: new EventEmitter() } }] });
    return { entity, order: TestBed.inject(BehaviourOrderService), history: TestBed.inject(SceneHistoryService) };
  }

  it('moves a behaviour up and down, and can be undone', async () => {
    const [a, b, c] = [new RotateBehaviour(), new ColliderBehaviour(), new AudioEmitterBehaviour()];
    const { entity, order, history } = entityWith(a, b, c);
    order.move(c, -1, 'Sound');
    expect(entity.behaviours).toEqual([a, c, b]);
    order.move(a, 1, 'Rotation');
    expect(entity.behaviours).toEqual([c, a, b]);
    await history.undo();
    await history.undo();
    expect(entity.behaviours).toEqual([a, b, c]);
    await history.redo();
    expect(entity.behaviours).toEqual([a, c, b]);
  });

  it('goes no further than the ends', () => {
    const [a, b] = [new RotateBehaviour(), new ColliderBehaviour()];
    const { entity, order, history } = entityWith(a, b);
    expect([order.canMove(a, -1), order.canMove(a, 1), order.canMove(b, -1), order.canMove(b, 1)]).toEqual([false, true, true, false]);
    order.move(a, -1, 'Rotation');
    expect(entity.behaviours).toEqual([a, b]);
    expect(history.canUndo()).toBeFalse();
  });

  it('goes past the parts of a terrain, which have no panel', () => {
    const terrain = Object.create(TerrainBehaviour.prototype, { uuid: { value: 't' }, parent: { value: null, writable: true } });
    const grass = Object.create(TerrainGrassBehaviour.prototype, { uuid: { value: 'g' }, parent: { value: null, writable: true } });
    const body = new ColliderBehaviour();
    const { entity, order } = entityWith(terrain, grass, body);
    order.move(body, -1, 'Collider');
    expect(entity.behaviours.map((b) => b.uuid)).toEqual([body.uuid, 't', 'g']);
  });
});
