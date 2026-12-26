import { computed, inject, Injectable, NgZone, signal } from '@angular/core';
import { AnimationClip, AnimationClipData, Animator, ChannelTracks, KeyEase, SceneEntity, TRANSFORM_COMPONENT, TrackBinding, TrackSampler, TrackValue } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { BehaviourCreatorService } from '@editor/scene/entities/behaviour-creator.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { ToastService } from '@editor/shell/toast/toast.service';
import { scoped } from '../../i18n/i18n';
import { AnimationFilesService } from './animation-files.service';
import { AnimatorClipList, ClipFile } from './animator-clip-list';
import { ClipReload } from './clip-reload';
import { AnimatableField } from './model/animatable-fields';
import { ClipEdits, CopiedKeys, KeyRef, TrackTarget } from './model/clip-edits';
import { ClipHistory } from './model/clip-history';
import { Playhead } from './playback/playhead';
import { PoseSkeleton } from './pose/pose-skeleton';
import { AnimationPreviewService } from './preview/animation-preview.service';

const tr = scoped('editor.animation.animation_session');

/** How often hand-made changes are looked for while recording (ms). */
const RECORD_EVERY = 100;
/** How long after the last change the file is written (ms). */
const SAVE_DELAY = 500;

/**
 * What the Animation panel works on: an entity with its Animator, one of its clips, the time
 * under the cursor and the selected keys. Changes are written to the clip's file by themselves.
 */
@Injectable({ providedIn: 'root' })
export class AnimationSession {
  private readonly editor = inject(EditorService);
  private readonly files = inject(AnimationFilesService);
  private readonly preview = inject(AnimationPreviewService);
  private readonly behaviours = inject(BehaviourCreatorService);
  private readonly selectionMenu = inject(SceneTreeMenuService);
  private readonly toast = inject(ToastService);
  private readonly zone = inject(NgZone);
  private readonly history = new ClipHistory();

  /** The Animator's entity, or the selected one when no Animator moves it yet. */
  readonly root = signal<SceneEntity | null>(null);
  readonly clips = signal<ClipFile[]>([]);
  /** The clips that came with the model: played as they are, or copied to be changed. */
  readonly modelClips = signal<AnimationClip[]>([]);
  /** The bones under the entity, when it is a character. */
  readonly skeleton = signal<PoseSkeleton | null>(null);
  /** Whether the bones are shown and what is done to them becomes keys. */
  readonly posing = signal(false);
  /** The address of the open clip. */
  readonly uri = signal<string | null>(null);
  readonly clip = this.history.clip.asReadonly();
  readonly canUndo = this.history.canUndo;
  readonly canRedo = this.history.canRedo;
  readonly playhead = new Playhead();
  /** The time under the cursor; while playing it follows a few times a second (see Playhead). */
  readonly time = this.playhead.time;
  readonly playing = signal(false);
  readonly recording = signal(false);
  readonly previewing = this.preview.showing.asReadonly();
  readonly selection = signal<KeyRef[]>([]);
  readonly busy = signal(false);
  /** The time as a frame number. */
  readonly frame = computed(() => Math.round(this.time() * (this.clip()?.fps ?? 60)));

  private copied: CopiedKeys = [];
  private dragged: { clip: AnimationClipData; refs: KeyRef[]; gesture: string } | null = null;
  private drags = 0;
  /** Whether the panel is on screen: closed, it follows nothing. */
  private active = false;
  private opening = 0;
  private animationFrame = 0;
  private recordTimer: ReturnType<typeof setInterval> | null = null;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private saving: Promise<void> = Promise.resolve();
  private unsaved: { uri: string; clip: AnimationClipData; project: string } | null = null;

  constructor() {
    inject(SceneTreeService).onEntitySelected.subscribe((entity: SceneEntity | null) => {
      // While a character is posed, a click beside it does not leave it.
      if (entity && this.active && !this.posing()) this.follow(entity);
    });
    this.editor.onSceneLoaded.subscribe(() => this.sceneChanged());
    this.editor.onSceneUpdated.subscribe(() => this.refresh());
  }

  /** The panel opened: it goes to what is selected. */
  activate(): void {
    this.active = true;
    this.refresh();
    const selected = this.selectionMenu.primaryEntity();
    if (selected) this.follow(selected);
  }

  /** The panel closed: the scene is itself again. */
  deactivate(): void {
    this.active = false;
    this.stopPreview();
    void this.flush();
  }

  // ---- What is open

  /** Goes to the entity that animates the selected one. */
  follow(entity: SceneEntity): void {
    const root = AnimatorClipList.rootOf(entity) ?? entity;
    if (root === this.root()) return;
    this.close();
    this.root.set(root);
    this.refresh();
    void root.getBehaviour(Animator)?.whenLoaded().then(() => this.root() === root && this.refresh());
    const first = this.clips()[0];
    if (first) void this.open(first.uri);
  }

  /** Opens a clip of the entity. */
  async open(uri: string): Promise<void> {
    if (uri === this.uri()) return;
    this.closeClip();
    const ticket = ++this.opening;
    this.uri.set(uri);
    try {
      await this.flush();
      const clip = await this.files.read(uri);
      if (ticket === this.opening) this.history.open(clip);
    } catch (error) {
      console.error(`[Animation] Cannot read ${uri}`, error);
      if (ticket !== this.opening) return;
      this.uri.set(null);
      this.toast.error(tr('error.clip_unreadable'));
    }
  }

  /** Opens a clip file on an entity of the scene that plays it. False when none does. */
  openFile(uri: string): boolean {
    const plays = (e: SceneEntity) => !!e.getBehaviour(Animator)?.clipUris.includes(uri);
    const current = this.root();
    const root = current && plays(current) ? current : this.editor.scene?.objects.find(plays);
    if (!root) return false;
    this.follow(root);
    void this.open(uri);
    return true;
  }

  /** Makes a clip for the entity, with an Animator when it has none, and opens it. From a model's clip, it is a copy to change. */
  async create(from?: AnimationClip): Promise<void> {
    const root = this.root();
    if (!root || this.busy()) return;
    this.busy.set(true);
    try {
      const file = from
        ? await this.files.create(tr('label.clip_copy', { name: from.name }), ChannelTracks.of(root, from))
        : await this.files.create(tr('label.new_clip', { name: root.name }));
      if (!root.getBehaviour(Animator)) {
        const kind = this.behaviours.kinds().find((k) => k.name === 'Animator');
        if (kind) this.behaviours.add([root], kind);
      }
      const animator = root.getBehaviour(Animator);
      if (!animator) return;
      AnimatorClipList.add(animator, file);
      await ClipReload.of(animator);
      this.editor.onSceneUpdated.emit(this.editor.scene);
      this.editor.inspectAgain.emit();
      if (this.root() === root) await this.open(file.uri);
    } catch (error) {
      console.error('[Animation] Cannot make a clip', error);
      this.toast.error(tr('error.clip_not_made'));
    } finally {
      this.busy.set(false);
    }
  }

  // ---- Time

  /** Shows the clip at a time. What was changed by hand is recorded first. */
  seek(time: number, snap = true): void {
    const clip = this.clip();
    if (!clip) return;
    this.record();
    this.playhead.jump(snap ? ClipEdits.snap(clip, time) : Math.max(0, time));
    this.show();
  }

  /** Goes to the key before or after. */
  seekKey(direction: 1 | -1): void {
    const clip = this.clip(), now = this.playhead.at;
    if (!clip) return;
    const times = ClipEdits.keyTimes(clip);
    const to = direction > 0 ? times.find((t) => t > now + 1e-4) : times.filter((t) => t < now - 1e-4).at(-1);
    if (to !== undefined) this.seek(to);
  }

  togglePlay(): void {
    if (this.playing()) return this.pause();
    const clip = this.clip();
    if (!clip) return;
    this.record();
    if (this.playhead.at >= clip.duration - 1e-4) this.playhead.jump(0);
    this.playing.set(true);
    let last = performance.now();
    const step = (now: number) => {
      const playing = this.clip();
      if (!this.playing() || !playing) return;
      const time = this.playhead.at + Math.max(0, now - last) / 1000;
      last = now;
      const ended = time >= playing.duration;
      if (ended && !playing.loop) this.playhead.jump(playing.duration);
      else this.playhead.advance(ended ? time % playing.duration : time, now);
      this.show();
      if (ended && !playing.loop) this.zone.run(() => this.playing.set(false));
      else this.animationFrame = requestAnimationFrame(step);
    };
    this.zone.runOutsideAngular(() => (this.animationFrame = requestAnimationFrame(step)));
  }

  pause(): void {
    cancelAnimationFrame(this.animationFrame);
    if (!this.playing()) return;
    this.playing.set(false);
    this.seek(this.playhead.at);
  }

  /** Puts the scene back as it is without the clip. */
  stopPreview(): void {
    this.pause();
    this.setRecording(false);
    this.preview.stop();
  }

  togglePreview(): void {
    if (this.previewing()) this.stopPreview();
    else this.show();
  }

  // ---- Keys

  /** While recording, what is changed by hand on the selected entities becomes keys. */
  setRecording(on: boolean): void {
    if (on === this.recording() || (on && !this.clip())) return;
    if (this.recordTimer) clearInterval(this.recordTimer);
    this.recordTimer = null;
    if (!on) this.record();
    this.recording.set(on);
    if (!on) {
      this.posing.set(false);
      return;
    }
    this.pause();
    this.show();
    this.zone.runOutsideAngular(() => (this.recordTimer = setInterval(() => this.record(), RECORD_EVERY)));
  }

  /** Shows the bones and records what is done to them. */
  setPosing(on: boolean): void {
    if (on && (!this.skeleton() || !this.clip())) return;
    this.setRecording(on);
    this.posing.set(on);
    // From now on every bone is watched, not only what is selected.
    if (on) this.show();
  }

  /**
   * Changes the pose of the whole character in one step: every bone gets a key at the cursor.
   * @param apply Moves the bones.
   */
  pose(apply: (skeleton: PoseSkeleton) => void): void {
    const root = this.root(), skeleton = this.skeleton();
    if (!root || !skeleton || !this.posing()) return;
    this.pause();
    this.record();
    const clip = this.clip()!, at = ClipEdits.snap(clip, this.playhead.at);
    apply(skeleton);
    let next = this.withChanges(clip);
    for (const bone of skeleton.bones) {
      const path = TrackBinding.pathTo(root, bone);
      if (!path) continue;
      for (const property of skeleton.parentOf(bone) ? ['rotation'] : ['position', 'rotation']) {
        const target = this.targetOf(root, { path, component: TRANSFORM_COMPONENT, property }), track = ClipEdits.track(next, ClipEdits.keyOf(target));
        const value: TrackValue | undefined = (track && TrackSampler.sample(track, at)) ?? TrackBinding.resolve(root, target)?.read();
        if (value !== undefined) next = ClipEdits.setKey(next, target, at, value);
      }
    }
    this.change(next);
  }

  /** Starts animating a property of an entity: a key at the cursor with the value it has. */
  addField(entity: SceneEntity, field: AnimatableField): void {
    const root = this.root(), path = root && TrackBinding.pathTo(root, entity);
    if (path) this.addKey({ path, ...field });
  }

  /** Puts a key with the value a property has now. */
  addKey(target: TrackTarget, time = this.playhead.at): void {
    const clip = this.clip(), root = this.root();
    if (!clip || !root) return;
    const track = ClipEdits.track(clip, ClipEdits.keyOf(target)), at = ClipEdits.snap(clip, time);
    const value = (track && TrackSampler.sample(track, at)) ?? TrackBinding.resolve(root, target)?.read();
    if (value === undefined) return;
    this.change(ClipEdits.setKey(clip, this.targetOf(root, target), at, value));
    this.selection.set([{ track: ClipEdits.keyOf(target), time: at }]);
  }

  /** A key at the cursor for every property the clip has. */
  addKeys(): void {
    let clip = this.clip();
    if (!clip) return;
    const at = ClipEdits.snap(clip, this.playhead.at);
    for (const track of clip.tracks) clip = ClipEdits.setKey(clip, track, at, TrackSampler.sample(track, at)!);
    this.change(clip);
  }

  removeTrack(key: string): void {
    this.edit((clip) => ClipEdits.removeTrack(clip, key));
  }

  removeSelected(): void {
    this.edit((clip) => ClipEdits.removeKeys(clip, this.selection()));
  }

  setEase(ease: KeyEase): void {
    this.edit((clip) => ClipEdits.setEase(clip, this.selection(), ease));
  }

  /** Moves the selected keys while they are dragged, always from where the drag began. */
  dragSelected(by: number): void {
    const clip = this.clip();
    if (!clip) return;
    this.dragged ??= { clip, refs: this.selection(), gesture: `drag ${++this.drags}` };
    const moved = ClipEdits.moveKeys(this.dragged.clip, this.dragged.refs, by);
    this.change(moved.clip, this.dragged.gesture, Infinity);
    this.selection.set(moved.refs);
  }

  endDrag(): void {
    this.dragged = null;
  }

  copy(): void {
    const clip = this.clip();
    if (clip && this.selection().length) this.copied = ClipEdits.copy(clip, this.selection());
  }

  /** Puts the copied keys at the cursor. */
  paste(): void {
    const clip = this.clip();
    if (!clip || !this.copied.length) return;
    const pasted = ClipEdits.paste(clip, this.copied, this.playhead.at);
    this.change(pasted.clip);
    this.selection.set(pasted.refs);
  }

  setDuration(seconds: number): void {
    this.edit((clip) => ClipEdits.setDuration(clip, seconds));
  }

  setFps(fps: number): void {
    this.edit((clip) => ClipEdits.setFps(clip, fps));
  }

  toggleLoop(): void {
    this.edit((clip) => ({ ...clip, loop: !clip.loop }));
  }

  undo(): void {
    this.record();
    if (this.history.undo()) this.changed();
  }

  redo(): void {
    this.record();
    if (this.history.redo()) this.changed();
  }

  // ---- Saving

  /** Writes what is waiting to be written. */
  flush(): Promise<void> {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const waiting = this.unsaved;
    this.unsaved = null;
    if (waiting) this.saving = this.saving.then(() => this.write(waiting));
    return this.saving;
  }

  /** Before the game plays: the scene has its own values, and the file what the panel shows. */
  async beforePlay(): Promise<void> {
    this.stopPreview();
    await this.flush();
  }

  private async write({ uri, clip, project }: NonNullable<typeof this.unsaved>): Promise<void> {
    try {
      await this.files.write(uri, clip, project);
      // The scene may be another by now: only Animators that are still there.
      for (const entity of this.editor.scene?.objects ?? [])
        for (const animator of entity.getBehaviours(Animator)) if (animator.clipUris.includes(uri)) await ClipReload.of(animator);
    } catch (error) {
      console.error(`[Animation] Cannot write ${uri}`, error);
      this.toast.error(tr('error.clip_not_saved'));
    }
  }

  // ---- Inside

  private edit(change: (clip: AnimationClipData) => AnimationClipData): void {
    this.record();
    const clip = this.clip();
    if (clip) this.change(change(clip));
  }

  private change(next: AnimationClipData, gesture = '', within?: number): void {
    if (this.history.change(next, gesture, within)) this.changed();
  }

  /** After the clip changed: shown again, its selection brought up to date and its file written soon. */
  private changed(): void {
    const clip = this.clip()!, uri = this.uri()!;
    this.selection.update((refs) => ClipEdits.existing(clip, refs));
    if (this.previewing()) this.show();
    this.unsaved = { uri, clip, project: this.files.project() };
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => void this.flush(), SAVE_DELAY);
  }

  private show(): void {
    const root = this.root(), clip = this.clip();
    if (root && clip) this.preview.show(root, clip, this.playhead.at, this.recording() ? this.watched() : []);
  }

  /** Makes keys of what was changed by hand since the last time. */
  private record(): void {
    const clip = this.clip();
    if (!this.recording() || this.playing() || !clip) return;
    const recorded = this.withChanges(clip);
    if (recorded !== clip) this.zone.run(() => this.change(recorded, 'record'));
  }

  /** The clip with keys for what was changed by hand; the same one when nothing was. */
  private withChanges(clip: AnimationClipData): AnimationClipData {
    const root = this.root()!, changes = this.preview.changes(this.watched());
    const at = ClipEdits.snap(clip, this.playhead.at);
    for (const { target: changed, key, before, value } of changes) {
      const target = this.targetOf(root, changed);
      // The first key of a property away from the start: it leaves from the value it had.
      if (!ClipEdits.track(clip, key) && at > 0) clip = ClipEdits.setKey(clip, target, 0, before);
      clip = ClipEdits.setKey(clip, target, at, value);
    }
    return clip;
  }

  /** What a new track animates: a bone's rotation takes the shortest turn. */
  private targetOf(root: SceneEntity, target: TrackTarget): TrackTarget {
    const bone = target.component === TRANSFORM_COMPONENT && target.property === 'rotation' && this.skeleton()?.has(ClipEdits.entityOf(root, target));
    return bone ? { ...target, turn: 'shortest' } : target;
  }

  private watched(): SceneEntity[] {
    const selected = this.selectionMenu.selectedEntities();
    return this.posing() ? [...new Set([...selected, ...this.skeleton()!.bones])] : selected;
  }

  private refresh(): void {
    const root = this.root();
    if (!root) return;
    if (!this.editor.scene?.objects.includes(root)) {
      this.preview.forget();
      this.close();
      this.root.set(null);
      this.clips.set([]);
      return;
    }
    const clips = AnimatorClipList.files(root.getBehaviour(Animator) ?? null);
    this.clips.set(clips);
    this.modelClips.set(AnimatorClipList.ofModels(root.getBehaviour(Animator) ?? null));
    this.skeleton.set(PoseSkeleton.of(root));
    if (this.posing() && !this.skeleton()) this.setPosing(false);
    if (this.uri() && !clips.some((c) => c.uri === this.uri())) this.closeClip();
  }

  /** Another scene, or the same one built again after Play: the same entity by its id. */
  private sceneChanged(): void {
    const id = this.root()?.uuid, uri = this.uri();
    this.preview.forget();
    this.close();
    this.root.set(null);
    this.clips.set([]);
    const again = id ? this.editor.scene?.objects.find((e) => e.uuid === id) : undefined;
    if (!again) return;
    this.follow(again);
    if (uri && this.clips().some((c) => c.uri === uri)) void this.open(uri);
  }

  private close(): void {
    this.closeClip();
    this.modelClips.set([]);
    this.skeleton.set(null);
    this.root.set(null);
  }

  private closeClip(): void {
    this.opening++;
    this.stopPreview();
    void this.flush();
    this.uri.set(null);
    this.history.open(null);
    this.selection.set([]);
    this.playhead.jump(0);
    this.dragged = null;
  }
}
