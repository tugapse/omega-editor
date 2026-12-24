import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { vec3 } from 'gl-matrix';
import { Transform } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { GizmoMode } from '@editor/viewport/gizmos/gizmo-mode.enum';
import { AnimationSession } from '../animation-session.service';
import { PoseCopy } from './pose-copy';
import { PoseSkeleton } from './pose-skeleton';
import { TwoBoneIk } from './two-bone-ik';

/** What is done to a character's whole pose, and pulling its hands and feet. */
@Injectable({ providedIn: 'root' })
export class PoseTools {
  private readonly session = inject(AnimationSession);
  private readonly editor = inject(EditorService);

  /** Moving a bone turns the two above it. */
  readonly ik = signal(false);
  readonly copied = signal<PoseCopy | null>(null);

  constructor() {
    // Bones are turned, unless they are pulled.
    effect(() => {
      if (!this.session.posing()) return;
      const mode = this.ik() ? GizmoMode.Translate : GizmoMode.Rotate;
      untracked(() => this.editor.gizmoMode.next(mode));
    });
  }

  /** The skeleton being posed. */
  skeleton(): PoseSkeleton | null {
    return this.session.posing() ? this.session.skeleton() : null;
  }

  /** A key at the cursor for every bone. */
  key(): void {
    this.session.pose(() => {});
  }

  copy(): void {
    const skeleton = this.skeleton();
    if (skeleton) this.copied.set(PoseCopy.of(skeleton));
  }

  paste(mirrored = false): void {
    const pose = this.copied();
    if (pose) this.session.pose((skeleton) => (mirrored ? pose.applyMirrored(skeleton) : pose.apply(skeleton)));
  }

  /** The model's own pose. */
  reset(): void {
    this.session.pose((skeleton) => PoseCopy.reset(skeleton));
  }

  /** Puts a bone where it is dragged by turning the two above it. False when it is not one to pull. */
  pull(bone: Transform, to: vec3): boolean {
    const skeleton = this.ik() ? this.skeleton() : null, end = bone.parentEntity;
    const middle = end && skeleton?.has(end) ? skeleton.parentOf(end) : null, top = middle && skeleton!.parentOf(middle);
    if (!top) return false;
    TwoBoneIk.reach(top.transform, middle.transform, bone, to, skeleton!.root.transform.right);
    return true;
  }
}
