import { computed, inject, Injectable, NgZone, OnDestroy, signal } from '@angular/core';
import { Animator, AnimatorControllerData, AnimatorControllers, Scene } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';

/** What is chosen in the graph: a state, a transition (its index), or nothing. */
export type ControllerSelection = { kind: 'state'; name: string } | { kind: 'transition'; index: number } | null;

/** The controller while the game runs: the state it is in and its parameter values. */
export interface ControllerLive {
  state: string;
  values: Record<string, number | boolean>;
}

/**
 * One animator controller open in a window: finds its Animator in the editor's scene (by uuid,
 * so it is found again when the scene is reloaded after Play), gives its panels the controller,
 * the selection and, while the game runs, the live state; and puts their edits on the Animator.
 * Provided by each controller window.
 */
@Injectable()
export class ControllerSession implements OnDestroy {
  private editor = inject(EditorService);
  private zone = inject(NgZone);

  /** The controller as the panels show it. */
  readonly controller = signal<AnimatorControllerData>(AnimatorControllers.empty());
  readonly selection = signal<ControllerSelection>(null);
  /** The live state while the game runs, else null. */
  readonly live = signal<ControllerLive | null>(null, { equal: ControllerSession.sameLive });
  /** The Animator's clips, for the states to play. */
  readonly clips = signal<string[]>([]);
  /** False when the Animator is no longer in the scene (or has no controller). */
  readonly found = signal(true);

  /** The selected state, if a state is selected. */
  readonly selectedState = computed(() => {
    const s = this.selection();
    return s?.kind === 'state' ? (this.controller().states.find((x) => x.name === s.name) ?? null) : null;
  });
  /** The selected transition and its index, if one is selected. */
  readonly selectedTransition = computed(() => {
    const s = this.selection();
    const t = s?.kind === 'transition' ? this.controller().transitions[s.index] : undefined;
    return t && s?.kind === 'transition' ? { index: s.index, transition: t } : null;
  });

  private animatorId = '';
  private timer: ReturnType<typeof setInterval> | null = null;
  private subscription = this.editor.onSceneUpdated.subscribe((scene: Scene) => this.find(scene));

  /** Starts on the Animator with this uuid. */
  open(animatorId: string): void {
    this.animatorId = animatorId;
    this.find(this.editor.scene);
    // Outside Angular: only what changes is shown, not the whole editor checked each time.
    this.zone.runOutsideAngular(() => (this.timer = setInterval(() => this.watch(), 150)));
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    if (this.timer) clearInterval(this.timer);
  }

  /** The Animator, if it is still in the scene. */
  animator(): Animator | null {
    return this.editor.scene ? ControllerSession.findAnimator(this.editor.scene, this.animatorId) : null;
  }

  /** The name of the entity the Animator is on. */
  entityName(): string {
    return this.animator()?.parent?.name ?? '';
  }

  /**
   * Puts an edited controller on the Animator (and on show). The selection follows a renamed
   * state when `rename` says how.
   */
  apply(next: AnimatorControllerData, rename?: { from: string; to: string }): void {
    if (next === this.controller()) return;
    const animator = this.animator();
    if (!animator) return;
    animator.useController(next);
    this.controller.set(next);
    const s = this.selection();
    if (rename && s?.kind === 'state' && s.name === rename.from && next.states.some((x) => x.name === rename.to)) this.selection.set({ kind: 'state', name: rename.to });
    this.dropStaleSelection();
    this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  /** Sets a parameter's value while the game runs. */
  setLive(name: string, value: number | boolean): void {
    this.animator()?.set(name, value);
    this.watch();
  }

  /** Finds an Animator by uuid among a scene's entities. */
  static findAnimator(scene: Scene, id: string): Animator | null {
    for (const entity of scene.objects) {
      for (const b of entity.behaviours) if (b instanceof Animator && b.uuid === id) return b;
    }
    return null;
  }

  private static sameLive(a: ControllerLive | null, b: ControllerLive | null): boolean {
    if (!a || !b) return a === b;
    const names = Object.keys(a.values);
    return a.state === b.state && names.length === Object.keys(b.values).length && names.every((n) => a.values[n] === b.values[n]);
  }

  private find(scene: Scene | undefined): void {
    const animator = scene ? ControllerSession.findAnimator(scene, this.animatorId) : null;
    this.found.set(!!animator?.controller);
    if (!animator?.controller) return;
    if (animator.controller !== this.controller()) this.controller.set(animator.controller);
    this.clips.set(animator.clipUris.map((_, i) => animator.clipNames[i] ?? '').filter((n) => n));
    const loaded = animator.clipList.map((c) => c.name);
    if (loaded.length) this.clips.set(loaded);
    this.dropStaleSelection();
  }

  /** Keeps up with the game while it runs. */
  private watch(): void {
    const animator = this.animator();
    if (!this.editor.scene?.isRunning || !animator?.controller) {
      if (this.live()) this.live.set(null);
      if (animator && animator.controller !== this.controller()) this.find(this.editor.scene);
      return;
    }
    const values: Record<string, number | boolean> = {};
    for (const p of animator.controller.parameters) {
      const v = animator.get(p.name);
      if (v !== undefined) values[p.name] = v;
    }
    this.live.set({ state: animator.state, values });
  }

  private dropStaleSelection(): void {
    const s = this.selection();
    const c = this.controller();
    if (s?.kind === 'state' && !c.states.some((x) => x.name === s.name)) this.selection.set(null);
    if (s?.kind === 'transition' && !c.transitions[s.index]) this.selection.set(null);
  }
}
