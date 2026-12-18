import { Injectable } from '@angular/core';
import { ObjectInstanciator } from 'omega-game-engine';

/**
 * Which classes the project's scripts registered from their metadata. The
 * engine never forgets a class, so a script that was deleted or renamed would
 * still be offered: this tells which ones are gone.
 */
@Injectable({ providedIn: 'root' })
export class ScriptRegistryService {
  /** How each script ever loaded was registered, by name. */
  private readonly factories = new Map<string, Function>();
  private current: ReadonlySet<string> = new Set();

  /**
   * Notes the scripts of a bundle that has just been registered.
   * @param names The names it registered from metadata.
   */
  loaded(names: readonly string[]): void {
    this.current = new Set(names);
    for (const name of names) this.factories.set(name, ObjectInstanciator.getDependency(name));
  }

  /**
   * Whether a registered class belongs to a script that is no longer there.
   * @param name The class's registered name.
   */
  isGone(name: string): boolean {
    // Registered again by other means (main.ts): it has another factory.
    return !this.current.has(name) && this.factories.has(name) && this.factories.get(name) === ObjectInstanciator.getDependency(name);
  }
}
