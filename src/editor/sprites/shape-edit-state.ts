import type { Point2, SpriteShapeBehaviour } from 'omega-game-engine';

/** The sprite shape whose points the Scene view edits, while its inspector has that on. */
export interface ShapeEditState {
  shape: SpriteShapeBehaviour;
  /** Called once a change ends, with the points before and after it, for undo. */
  record: (before: Point2[], after: Point2[]) => void;
}
