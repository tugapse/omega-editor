/** The fields a page's text is typed in; sliders, switches and colours are inputs too, but have no text. */
const TEXT = 'textarea, [contenteditable=""], [contenteditable="true"], .monaco-editor *, input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=button])';

/** Whether someone is in the middle of writing in a field: there, Ctrl+Z is the field's own. */
export class FieldTyping {
  private static typed: Element | null = null;

  /** The text field with the focus. */
  static get field(): Element | null {
    const at = document.activeElement;
    return at?.matches(TEXT) ? at : null;
  }

  /** It has text that was not taken yet: neither Enter nor another field came after it. */
  static get active(): boolean {
    return !!FieldTyping.typed && FieldTyping.typed === FieldTyping.field;
  }

  /** @returns Stops noticing. */
  static watch(): () => void {
    const input = (e: Event) => (FieldTyping.typed = e.target as Element), done = () => (FieldTyping.typed = null);
    window.addEventListener('input', input, true);
    window.addEventListener('change', done, true);
    window.addEventListener('focusout', done, true);
    return () => {
      done();
      window.removeEventListener('input', input, true);
      window.removeEventListener('change', done, true);
      window.removeEventListener('focusout', done, true);
    };
  }
}
