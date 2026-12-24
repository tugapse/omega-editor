import { scoped } from '../../../../i18n/i18n';
import { AnimationTrack, SceneEntity, TRANSFORM_COMPONENT, TrackBinding, TrackPlayer, TrackValue } from 'omega-game-engine';

const tr = scoped('editor.animation.panel.animation_timeline.track_row');
/** The names of an entity's place; other properties go by their own. */
const PLACE: Record<string, () => string> = {
  position: () => tr('label.position'),
  rotation: () => tr('label.rotation'),
  scale: () => tr('label.scale'),
};

/** A track as the timeline lists it. */
export interface TrackRow {
  key: string;
  track: AnimationTrack;
  /** The entity's name, on its first row only. */
  entity: string;
  /** "Position", "UiRect › Opacity". */
  label: string;
  /** What it animates is not in the scene. */
  missing: boolean;
}

/** The timeline's rows and the texts in them. */
export class TrackRows {
  /** A row for each track, those of an entity together. */
  static of(root: SceneEntity, tracks: readonly AnimationTrack[]): TrackRow[] {
    const where = (t: AnimationTrack) => JSON.stringify(t.path);
    const places = [...new Set(tracks.map(where))];
    return places.flatMap((place) =>
      tracks
        .filter((t) => where(t) === place)
        .map((track, i) => ({
          key: TrackPlayer.keyOf(track),
          track,
          entity: i ? '' : track.path.length ? track.path.join(' / ') : root.name,
          label: TrackRows.label(track.component, track.property),
          missing: !TrackBinding.resolve(root, track),
        })),
    );
  }

  /** A property's name, after its component's unless it is the entity's place. */
  static label(component: string, property: string): string {
    if (component === TRANSFORM_COMPONENT) return PLACE[property]?.() ?? property;
    const name = property.replace(/^shader\.material\./, '').split('.').map(TrackRows.words).join(' ');
    return `${component.replace(/Behaviour$/, '')} › ${name}`;
  }

  /** A value in few characters. */
  static text(value: TrackValue | undefined): string {
    if (value === undefined) return '';
    const short = (v: number) => String(Math.round(v * 100) / 100);
    if (Array.isArray(value)) return value.map(short).join(', ');
    if (typeof value === 'number') return short(value);
    return typeof value === 'boolean' ? (value ? '✓' : '✕') : value;
  }

  private static words(name: string): string {
    const spaced = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
  }
}
