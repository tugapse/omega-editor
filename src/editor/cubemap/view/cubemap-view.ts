import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CUBEMAP_SIDES, CubemapSide } from 'omega-game-engine';
import { sideName, sideTowards } from '../side-names';
import { tr } from '../cubemap.i18n';
import { CubeLook, lookAtSide, lookDirection, lookTransform, sideTransform } from './cube-placement';

const SIZE = 600;
const PERSPECTIVE = 190;

/** A cubemap seen from inside: drag to look around. Each side has its name on it, and the one ahead is told. */
@Component({
  selector: 'editor-cubemap-view',
  templateUrl: './cubemap-view.html',
  styleUrl: './cubemap-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CubemapView {
  protected readonly tr = tr;
  /** Where each side's image can be shown from; the others are empty. */
  readonly pictures = input.required<Partial<Record<CubemapSide, string>>>();

  protected readonly size = SIZE;
  protected readonly perspective = PERSPECTIVE;
  protected readonly sides = CUBEMAP_SIDES.map((side) => ({ id: side.id, name: sideName(side.id), transform: sideTransform(side, SIZE) }));
  protected readonly look = signal<CubeLook>({ yaw: 0, pitch: 0 });
  protected readonly turned = computed(() => lookTransform(this.look(), PERSPECTIVE));
  protected readonly ahead = computed(() => sideName(sideTowards(lookDirection(this.look())).id));
  private held: { id: number; x: number; y: number } | null = null;

  /** Turns to a side. */
  lookAt(id: CubemapSide): void {
    this.look.set(lookAtSide(CUBEMAP_SIDES.find((s) => s.id === id)!));
  }

  protected press(event: PointerEvent): void {
    // Dragging looks around: it does not select the images or their names.
    event.preventDefault();
    this.held = { id: event.pointerId, x: event.clientX, y: event.clientY };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected move(event: PointerEvent): void {
    const held = this.held;
    if (held?.id !== event.pointerId) return;
    const dx = event.clientX - held.x, dy = event.clientY - held.y;
    this.held = { id: held.id, x: event.clientX, y: event.clientY };
    this.look.update((l) => ({ yaw: l.yaw - dx * 0.3, pitch: Math.min(90, Math.max(-90, l.pitch + dy * 0.3)) }));
  }

  protected release(): void {
    this.held = null;
  }
}
