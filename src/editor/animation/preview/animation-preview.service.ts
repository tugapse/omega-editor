import { Injectable, signal } from '@angular/core';
import { AnimationClipData, SceneEntity } from 'omega-game-engine';
import { ClipEdits } from '../model/clip-edits';
import { ClipPose } from './clip-pose';
import { ClipRecorder, RecordedChange } from './clip-recorder';

/**
 * The clip shown on the edited scene. The scene's own values come back when it stops, and while
 * the scene is read to be saved, played or copied (`suspend`): the clip never goes with it.
 */
@Injectable({ providedIn: 'root' })
export class AnimationPreviewService {
  /** Whether the entities are as the clip has them. */
  readonly showing = signal(false);

  private pose: ClipPose | null = null;
  private recorder: ClipRecorder | null = null;
  private clip: AnimationClipData | null = null;
  private time = 0;
  private suspended = 0;

  /** Shows a clip at a time on an entity and what is under it. */
  show(root: SceneEntity, clip: AnimationClipData, time: number, watched: readonly SceneEntity[] = []): void {
    if (this.pose?.root !== root) {
      this.stop();
      this.pose = new ClipPose(root);
      this.recorder = new ClipRecorder(root);
    }
    this.clip = clip;
    this.time = time;
    this.showing.set(true);
    if (this.suspended) return;
    this.pose.apply(clip, time);
    this.recorder!.settle(watched);
  }

  /** What was changed by hand on some entities since the last time, their own values noted. */
  changes(entities: readonly SceneEntity[]): RecordedChange[] {
    if (this.suspended || !this.pose || !this.recorder) return [];
    const changes = this.recorder.changes(entities);
    for (const c of changes) this.pose.keep(c.key, c.binding, c.before);
    return changes;
  }

  /** Puts the entities back as the scene has them. */
  stop(): void {
    if (!this.suspended) this.pose?.restore();
    this.pose = this.recorder = this.clip = null;
    this.showing.set(false);
  }

  /** Forgets the entities without touching them: their scene is gone. */
  forget(): void {
    this.pose = this.recorder = this.clip = null;
    this.showing.set(false);
  }

  /** Puts the scene's own values back for a while. Call what it returns to show the clip again. */
  suspend(): () => void {
    if (!this.suspended++) this.pose?.restore();
    let done = false;
    return () => {
      if (done) return;
      done = true;
      if (!--this.suspended && this.pose && this.clip) this.pose.apply(this.clip, this.time);
    };
  }

  /** Reads the scene with its own values. */
  atRest<T>(read: () => T): T {
    const resume = this.suspend();
    try {
      return read();
    } finally {
      resume();
    }
  }

  /** Whether the clip shown moves a property; `at` may leave out the way to it ('material.color'). */
  animates(entity: SceneEntity | null | undefined, component: string, at: string): boolean {
    if (!this.showing() || !this.clip || !this.pose || !entity) return false;
    const root = this.pose.root;
    return this.clip.tracks.some(
      (t) => t.component === component && (t.property === at || t.property.endsWith(`.${at}`)) && ClipEdits.entityOf(root, t) === entity,
    );
  }
}
