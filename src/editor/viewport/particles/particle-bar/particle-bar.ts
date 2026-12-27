import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, NgZone, viewChild } from '@angular/core';
import { scoped } from '../../../../i18n/i18n';
import { ParticlePreviewService } from '../particle-preview.service';

const tr = scoped('editor.viewport.particles.particle_bar');
/** Between looks at the time and the count (ms). */
const PACE = 100;

/** Plays the selected particle effect in the Scene view: play, start again, a moment, how fast, and how many there are. */
@Component({
  selector: 'editor-particle-bar',
  templateUrl: './particle-bar.html',
  styleUrl: './particle-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParticleBar {
  protected readonly tr = tr;
  protected readonly preview = inject(ParticlePreviewService);
  protected readonly speeds = [0.1, 0.25, 0.5, 1, 2];
  private readonly slider = viewChild.required<ElementRef<HTMLInputElement>>('slider');
  private readonly time = viewChild.required<ElementRef<HTMLElement>>('time');
  private readonly count = viewChild.required<ElementRef<HTMLElement>>('count');
  private dragging = false;

  constructor() {
    const zone = inject(NgZone), destroyed = inject(DestroyRef);
    // Written in place: the page is not checked for every number.
    afterNextRender(() => zone.runOutsideAngular(() => {
      const timer = setInterval(() => this.show(), PACE);
      destroyed.onDestroy(() => clearInterval(timer));
      this.show();
    }));
  }

  protected toggle(): void {
    this.preview.setPlaying(!this.preview.playing());
  }

  protected seek(input: HTMLInputElement): void {
    this.dragging = true;
    this.preview.seek(Number(input.value));
  }

  protected release(): void {
    this.dragging = false;
  }

  protected setSpeed(typed: string): void {
    this.preview.setSpeed(Number(typed));
  }

  private show(): void {
    const system = this.preview.selected();
    if (!system) return;
    const slider = this.slider().nativeElement, at = Math.max(system.playTime, 0);
    // What is born at the end is seen to its own end.
    const life = system.loop ? 0 : Math.max(system.start.life.value, 0);
    slider.max = String(system.duration + life);
    if (!this.dragging) slider.value = String(at);
    this.time().nativeElement.textContent = `${(this.dragging ? Number(slider.value) : at).toFixed(1)} s`;
    this.count().nativeElement.textContent = tr('status.count', { count: this.preview.count, max: system.maxParticles });
  }
}
