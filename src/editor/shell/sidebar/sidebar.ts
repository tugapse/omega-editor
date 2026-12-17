import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { SceneTree } from '@editor/scene/tree/scene-tree';
import { Scene } from 'omega-game-engine';

/**
 * @component
 * @description Sidebar component responsible for displaying scene-related controls and information.
 * @param {Scene} scene - The scene object to display context for.
 */
@Component({
  selector: 'editor-sidebar',
  imports: [SceneTree],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  /**
   * @input scene - The scene instance provided to the sidebar.
   */
  @Input() scene!: Scene;
}