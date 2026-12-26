import { DestroyRef, inject, Injectable, NgZone, signal } from '@angular/core';
import {
  CanonicalButtonName, evaluateAxisBindings, evaluateButtonBindings, evaluateVector2Bindings, Input, InputActionDefinition, readCanonicalButton, SwitchGripMode,
} from 'omega-game-engine';
import { CONTROLLER_BUTTONS } from 'src/runtime/input-settings';

/** What a player's controller is doing. */
export interface ControllerView {
  player: number;
  grip: SwitchGripMode | null;
  transport: string;
  pressed: CanonicalButtonName[];
  left: [number, number];
  right: [number, number];
}

/** No player has the keyboard: only controllers are looked at. */
const NOBODY = -1;

/** The connected controllers while a page shows them, read on every frame. Provided by the page. */
@Injectable()
export class ControllerMonitor {
  readonly controllers = signal<readonly ControllerView[]>([]);
  private frame = 0;
  private last = '[]';

  constructor() {
    const read = () => {
      this.read();
      this.frame = requestAnimationFrame(read);
    };
    inject(NgZone).runOutsideAngular(read);
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Whether some controller is doing an action now. */
  does(action: InputActionDefinition): boolean {
    return this.controllers().some(({ player }) => {
      const state = Input.getController(player);
      if (action.type === 'button') return evaluateButtonBindings(action.bindings.filter((b) => b.device === 'controller'), player, NOBODY, state);
      if (action.type === 'axis') return Math.abs(evaluateAxisBindings(action.bindings.filter((b) => b.device === 'controller'), player, NOBODY, state)) > 0.1;
      const out = { x: 0, y: 0 };
      evaluateVector2Bindings(action.bindings.filter((b) => b.device === 'controller'), player, NOBODY, state, out);
      return Math.hypot(out.x, out.y) > 0.1;
    });
  }

  private read(): void {
    Input.controllers.update();
    const views: ControllerView[] = [], round = (v: number) => Math.round(v * 20) / 20;
    for (let player = 0; player < Input.controllers.slotCount; player++) {
      const state = Input.getController(player);
      if (!state.connected) continue;
      views.push({
        player, grip: state.activeGrip, transport: state.transport,
        pressed: CONTROLLER_BUTTONS.filter((b) => readCanonicalButton(state, b)),
        left: [round(state.leftStick.x), round(state.leftStick.y)],
        right: [round(state.rightStick.x), round(state.rightStick.y)],
      });
    }
    const text = JSON.stringify(views);
    if (text === this.last) return;
    this.last = text;
    this.controllers.set(views);
  }
}
