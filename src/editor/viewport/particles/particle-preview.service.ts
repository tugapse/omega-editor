import { Injectable, signal } from '@angular/core';
import { ParticleSystemBehaviour, SceneEntity } from 'omega-game-engine';
import { ParticleEffect } from './particle-effect';

/** After an effect that does not repeat ends, it starts again (s). */
const REST = 0.8;

/**
 * Plays the selected particle effect while the scene is edited. Nothing of it is saved, and the
 * scene has no changes for having played it.
 */
@Injectable({ providedIn: 'root' })
export class ParticlePreviewService {
  /** The selected system; null when none is. */
  readonly selected = signal<ParticleSystemBehaviour | null>(null);
  readonly playing = signal(true);
  readonly speed = signal(1);
  private systems: ParticleSystemBehaviour[] = [];

  /** Those that go by themselves. The others follow the ones that ask them for particles. */
  private get leaders(): ParticleSystemBehaviour[] {
    return this.systems.filter((s) => !s.isSubEmitter);
  }

  private rested = 0;

  /** Plays the effect an entity is part of, and stops the one before. */
  select(entity: SceneEntity | null | undefined): void {
    const systems = ParticleEffect.of(entity);
    // Another part of the same effect: it goes on.
    if (!systems.length || systems[0] !== this.systems[0]) {
      this.stop();
      this.playing.set(true);
    }
    this.systems = systems;
    this.selected.set(entity?.getBehaviour(ParticleSystemBehaviour) ?? null);
    this.start();
  }

  /** Leaves the scene with no particles: before the game starts, or it is closed. */
  stop(): void {
    for (const system of this.systems) system.previewing = false;
    this.systems = [];
    this.selected.set(null);
    this.rested = 0;
  }

  setPlaying(on: boolean): void {
    this.playing.set(on);
    for (const system of this.systems) if (on) system.play();
    else system.pause();
  }

  setSpeed(speed: number): void {
    this.speed.set(speed);
    for (const system of this.systems) system.previewSpeed = speed;
  }

  restart(): void {
    this.rested = 0;
    for (const system of this.leaders) system.restart();
    this.setPlaying(true);
  }

  /** Stands still at a moment of the effect. */
  seek(seconds: number): void {
    this.setPlaying(false);
    for (const system of this.leaders) system.seek(seconds);
  }

  /** How many are alive in the whole effect. */
  get count(): number {
    return this.systems.reduce((n, s) => n + s.count, 0);
  }

  /** Called every frame. */
  update(seconds: number): void {
    if (!this.playing() || !this.systems.length) return;
    this.rested = this.systems.some((s) => s.isAlive) ? 0 : this.rested + seconds;
    if (this.rested > REST) this.restart();
  }

  private start(): void {
    for (const system of this.systems) {
      system.previewSpeed = this.speed();
      system.previewing = true;
      if (!this.playing()) system.pause();
    }
  }
}
