import { Injectable, signal } from '@angular/core';
import { DockZone, isDockZone, SizedZone } from './dock-zones';

const STORAGE_KEY = 'omg_workspace_layout';
const MIN_SIZE = 50;

/**
 * The panes with a size of their own: the workspace's zones, the code editor's
 * file tree, the shader windows' (the side, the preview's height, and the form
 * of a node written in GLSL) and the Prop Creator's settings.
 */
export type PaneId = SizedZone | 'codeTree' | 'shaderSide' | 'shaderPreview' | 'shaderNodeForm' | 'propSide';

export const DEFAULT_SIZES: Record<PaneId, number> = {
  left: 250, right: 340, bottom: 240, split: 560, codeTree: 240, shaderSide: 300, shaderPreview: 230, shaderNodeForm: 330, propSide: 320,
};

/** The panes sized by their height. */
export const TALL_PANES: ReadonlySet<PaneId> = new Set<PaneId>(['bottom', 'shaderPreview']);

/** Remembers the size of the workspace's panes and where each kind of window was docked. */
@Injectable({ providedIn: 'root' })
export class WorkspaceLayoutService {
  private readonly current = signal<Record<PaneId, number>>({ ...DEFAULT_SIZES });
  readonly sizes = this.current.asReadonly();
  private places: Record<string, DockZone> = {};

  constructor() {
    this.load();
  }

  /** Sets a pane's size in px; save() keeps it. */
  resize(zone: PaneId, size: number): void {
    this.current.update((sizes) => ({ ...sizes, [zone]: Math.max(MIN_SIZE, Math.round(size)) }));
  }

  /** The zone a kind of window was last docked in. */
  placeOf(kind: string): DockZone | null {
    return this.places[kind] ?? null;
  }

  /** Notes where a kind of window was docked, or that it floats again (null). */
  setPlace(kind: string, zone: DockZone | null): void {
    if (zone) this.places[kind] = zone;
    else delete this.places[kind];
    this.save();
  }

  save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ sizes: this.current(), places: this.places }));
  }

  private load(): void {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      const sizes = { ...DEFAULT_SIZES };
      for (const zone of Object.keys(sizes) as PaneId[]) {
        const size = saved?.sizes?.[zone];
        if (Number.isFinite(size) && size >= MIN_SIZE) sizes[zone] = size;
      }
      this.current.set(sizes);
      this.places = Object.fromEntries(Object.entries(saved?.places ?? {}).filter(([, zone]) => isDockZone(zone))) as Record<string, DockZone>;
    } catch {
      // Not readable: the defaults.
    }
  }
}
