import { SceneEntity, TrackBinding, TrackSampler, TrackValue } from 'omega-game-engine';
import { AnimatableFields } from '../model/animatable-fields';
import { ClipEdits, TrackTarget } from '../model/clip-edits';

/** A property that was changed by hand. */
export interface RecordedChange {
  target: TrackTarget;
  key: string;
  binding: TrackBinding;
  before: TrackValue;
  value: TrackValue;
}

/**
 * Finds what was changed by hand, whatever changed it (a gizmo, the inspector, a script's
 * inspector): it compares the entities' properties with how they were the last time.
 */
export class ClipRecorder {
  private known = new Map<string, { entity: SceneEntity; value: TrackValue }>();

  constructor(private readonly root: SceneEntity) {}

  /** What changed since the last time. An entity seen for the first time has no changes. */
  changes(entities: readonly SceneEntity[]): RecordedChange[] {
    const changes: RecordedChange[] = [];
    const now: typeof this.known = new Map();
    for (const { target, binding, key, value } of this.read(entities)) {
      now.set(key, { entity: binding.entity, value });
      const known = this.known.get(key);
      if (!known || known.entity !== binding.entity || ClipRecorder.same(target, known.value, value)) continue;
      changes.push({ target, key, binding, before: known.value, value: ClipRecorder.tidy(target, known.value, value) });
    }
    this.known = now;
    return changes;
  }

  /** Takes the entities as they are now: the clip moved them, not a hand. */
  settle(entities: readonly SceneEntity[]): void {
    this.known = new Map(this.read(entities).map(({ binding, key, value }) => [key, { entity: binding.entity, value }]));
  }

  private read(entities: readonly SceneEntity[]) {
    return entities.flatMap((entity) => {
      const path = TrackBinding.pathTo(this.root, entity);
      if (!path) return [];
      return AnimatableFields.of(entity).flatMap((field) => {
        const target = { path, ...field }, binding = TrackBinding.resolve(this.root, target), value = binding?.read();
        return binding && value !== undefined ? [{ target, binding, key: ClipEdits.keyOf(target), value }] : [];
      });
    });
  }

  private static same(target: TrackTarget, a: TrackValue, b: TrackValue): boolean {
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.every((v, i) => ClipRecorder.near(v, b[i]))) return true;
      // Turned by a quaternion, the same angles may be written another way.
      return TrackSampler.isRotation(target) && TrackSampler.sameRotation(a, b) && a.every((v, i) => Math.abs(v - b[i]) < 360);
    }
    return typeof a === 'number' && typeof b === 'number' ? ClipRecorder.near(a, b) : a === b;
  }

  private static near(a: number, b: number): boolean {
    return Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(a));
  }

  /** Without the noise of 32-bit numbers, and with angles that go on from the ones before. */
  private static tidy(target: TrackTarget, before: TrackValue, value: TrackValue): TrackValue {
    const round = (v: number) => Math.round(v * 1e4) / 1e4;
    if (typeof value === 'number') return round(value);
    if (!Array.isArray(value)) return value;
    // Half a turn or more typed in the inspector is meant; a gizmo's angles are always within half a turn.
    const jumps = TrackSampler.isRotation(target) && Array.isArray(before) && value.every((v) => Math.abs(v) <= 180);
    return (jumps ? TrackSampler.nearestAngles(value, before as number[]) : value).map(round);
  }
}
