import { CanonicalButtonName, Input, readCanonicalButton } from 'omega-game-engine';
import { CONTROLLER_BUTTONS, InputBinding } from 'src/runtime/input-settings';

/** What a press can be of. */
export interface CaptureKinds {
  keyboard?: boolean;
  /** Mouse buttons, pressed on this element. */
  mouse?: HTMLElement;
  controller?: boolean;
}

/** Keys the browser reports without saying which. */
const UNKNOWN = new Set(['Dead', 'Unidentified', 'Process', 'Compose']);

/**
 * Waits for the next key, mouse button or controller button. The press goes nowhere else: Escape
 * closes no window and Ctrl+S saves nothing. A press of the mouse outside the element gives up.
 */
export class InputCapture {
  private readonly off = new AbortController();
  private frame = 0;

  /**
   * @param view The window the editor shows this in (panels can be outside the page).
   * @param done Told what was pressed; null when it was given up.
   */
  constructor(private readonly view: Window, private readonly kinds: CaptureKinds, private readonly done: (binding: InputBinding | null) => void) {
    const options = { capture: true, signal: this.off.signal };
    view.addEventListener('keydown', (e) => this.key(e), options);
    view.addEventListener('pointerdown', (e) => this.pointer(e), options);
    view.addEventListener('blur', () => this.end(null), { signal: this.off.signal });
    if (kinds.controller) this.watch(InputCapture.held());
  }

  cancel(): void {
    this.end(null);
  }

  private key(event: KeyboardEvent): void {
    if (!this.kinds.keyboard && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat || UNKNOWN.has(event.key)) return;
    this.end(this.kinds.keyboard ? { device: 'keyboard', key: event.key.toLowerCase() } : null);
  }

  private pointer(event: PointerEvent): void {
    const { mouse } = this.kinds;
    if (!mouse?.contains(event.target as Node)) return this.end(null);
    event.preventDefault();
    event.stopImmediatePropagation();
    // The click, the menu or the page back that would follow, on the element only: clicks elsewhere go on.
    const swallow = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
    const after = new AbortController();
    for (const type of ['mousedown', 'mouseup', 'click', 'auxclick', 'contextmenu']) mouse.addEventListener(type, swallow, { capture: true, signal: after.signal });
    this.view.addEventListener('pointerup', () => setTimeout(() => after.abort(), 50), { capture: true, once: true });
    this.end({ device: 'mouse', button: event.button });
  }

  /** The first button that goes down; those held from before do not count until they are let go. */
  private watch(before: ReadonlySet<string>): void {
    this.frame = this.view.requestAnimationFrame(() => {
      Input.controllers.update();
      const now = InputCapture.held(), pressed = [...now].find((b) => !before.has(b));
      if (pressed) this.end({ device: 'controller', button: pressed.split(' ')[1] as CanonicalButtonName });
      else this.watch(now);
    });
  }

  /** Every button held, as "<player> <button>". */
  private static held(): Set<string> {
    const held = new Set<string>();
    for (let player = 0; player < Input.controllers.slotCount; player++)
      for (const button of CONTROLLER_BUTTONS) if (readCanonicalButton(Input.getController(player), button)) held.add(`${player} ${button}`);
    return held;
  }

  private end(binding: InputBinding | null): void {
    if (this.off.signal.aborted) return;
    this.off.abort();
    this.view.cancelAnimationFrame(this.frame);
    this.done(binding);
  }
}
