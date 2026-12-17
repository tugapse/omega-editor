import { EventEmitter, Injectable } from '@angular/core';
import { SceneEntity, Scene } from 'omega-game-engine';

/**
 * @injectable({ providedIn: 'root' })
 * @description Manages the scene tree structure and provides event mechanisms for entity selection within the game engine.
 * @class SceneTreeService
 */
@Injectable({ providedIn: 'root' })
export class SceneTreeService {
  /**
   * @event onEntitySelected
   * @description An event emitter that fires whenever a scene entity is selected by the user or system.
   * @emits {SceneEntity} The entity that was selected.
   */
  public onEntitySelected = new EventEmitter<SceneEntity>();
}