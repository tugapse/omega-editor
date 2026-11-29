import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { SceneTree } from '../scene-tree/scene-tree';
import { Scene } from 'omega-game-engine';

@Component({
  selector: 'editor-sidebar',
  imports: [SceneTree],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  @Input() scene!: Scene;
}
