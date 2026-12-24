/** A mark of the timeline's ruler. */
export interface RulerMark {
  time: number;
  x: number;
  /** Its text; empty for the small marks in between. */
  label: string;
}

/** Room before the clip's start, so its first keys can be grabbed. */
export const TIMELINE_START = 12;
/** Pixels between two marks with a text, at least. */
const LABEL_ROOM = 56;

/** Goes between seconds and pixels on the timeline. */
export class TimelineGeometry {
  static readonly MIN_ZOOM = 20;
  static readonly MAX_ZOOM = 4000;

  static toX(time: number, zoom: number): number {
    return TIMELINE_START + time * zoom;
  }

  static toTime(x: number, zoom: number): number {
    return Math.max(0, (x - TIMELINE_START) / zoom);
  }

  /** Pixels a second, kept within reach. */
  static zoom(value: number): number {
    return Math.min(TimelineGeometry.MAX_ZOOM, Math.max(TimelineGeometry.MIN_ZOOM, value));
  }

  /** The zoom that shows a clip whole. */
  static fit(duration: number, width: number): number {
    return TimelineGeometry.zoom((width - TIMELINE_START * 3) / Math.max(duration, 0.01));
  }

  /** The ruler's marks up to a time: on frames when they are far enough apart, on round times otherwise. */
  static marks(until: number, fps: number, zoom: number): RulerMark[] {
    const step = TimelineGeometry.step(fps, zoom), parts = step * fps >= 4.99 ? 5 : 1;
    const marks: RulerMark[] = [];
    for (let i = 0; (i * step) / parts <= until + 1e-6; i++) {
      const time = (i * step) / parts;
      marks.push({ time, x: TimelineGeometry.toX(time, zoom), label: i % parts ? '' : TimelineGeometry.label(time) });
    }
    return marks;
  }

  static label(time: number): string {
    return `${Math.round(time * 1000) / 1000}s`;
  }

  private static step(fps: number, zoom: number): number {
    const frames = [1, 2, 5].map((n) => n / fps), seconds = [0.1, 0.2, 0.5, 1, 2, 5, 10, 30, 60, 300];
    return [...frames, ...seconds.filter((s) => s > 5 / fps)].find((s) => s * zoom >= LABEL_ROOM) ?? 600;
  }
}
