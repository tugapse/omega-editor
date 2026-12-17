type KeyState = Pick<KeyboardEvent, 'ctrlKey' | 'metaKey'>;

/**
 * Whether Ctrl (or Cmd) is held. It listens on the window, since the key can go
 * down while another panel has the focus and the viewport would miss it.
 */
export class SnapKey {
  private static listening = false;
  private static down = false;

  /** True while the key is held. */
  static get held(): boolean {
    SnapKey.listen();
    return SnapKey.down;
  }

  /** Starts listening, once. */
  static listen(): void {
    if (SnapKey.listening) return;
    SnapKey.listening = true;
    const note = (event: Event) => {
      const { ctrlKey, metaKey } = event as Event & KeyState;
      SnapKey.down = ctrlKey || metaKey;
    };
    for (const type of ['keydown', 'keyup', 'pointerdown', 'pointermove'])
      window.addEventListener(type, note, { capture: true, passive: true });
    window.addEventListener('blur', () => (SnapKey.down = false));
  }
}
