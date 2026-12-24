/** How often rules added by code are looked for (they fire no event). */
const RULES_CHECK_MS = 1000;

/** Keeps another browser window with this page's styles and theme, also those that arrive later. */
export class StyleMirror {
  private readonly copies = new Map<Element, { copy: Element; rules: number }>();
  private readonly observer = new MutationObserver(() => this.sync());
  private readonly timer: ReturnType<typeof setInterval>;

  constructor(private readonly target: Document, private readonly source: Document = document) {
    this.sync();
    this.observer.observe(source.head, { childList: true, subtree: true, characterData: true });
    this.observer.observe(source.body, { attributes: true, attributeFilter: ['class', 'style'] });
    this.observer.observe(source.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    this.timer = setInterval(() => this.sync(), RULES_CHECK_MS);
  }

  stop(): void {
    this.observer.disconnect();
    clearInterval(this.timer);
  }

  private sync(): void {
    for (const name of ['class', 'style']) {
      StyleMirror.copyAttribute(this.source.body, this.target.body, name);
      StyleMirror.copyAttribute(this.source.documentElement, this.target.documentElement, name);
    }
    const present = new Set<Element>(this.source.querySelectorAll('style, link[rel="stylesheet"]'));
    for (const [element, { copy }] of this.copies) {
      if (present.has(element)) continue;
      copy.remove();
      this.copies.delete(element);
    }
    for (const element of present) this.copy(element);
  }

  private copy(element: Element): void {
    const known = this.copies.get(element);
    if (element instanceof HTMLLinkElement) {
      if (!known) this.add(element, 0);
      return;
    }
    const style = element as HTMLStyleElement;
    const rules = style.sheet?.cssRules.length ?? 0;
    const copy = known?.copy ?? this.add(style, rules);
    // Rules added by code are not in the element's text.
    const text = style.textContent || [...(style.sheet?.cssRules ?? [])].map((r) => r.cssText).join('\n');
    if ((!known || known.rules !== rules || style.textContent) && copy.textContent !== text) copy.textContent = text;
    this.copies.set(style, { copy, rules });
  }

  private add(element: Element, rules: number): Element {
    const copy = this.target.importNode(element, element instanceof HTMLStyleElement);
    if (element instanceof HTMLLinkElement) (copy as HTMLLinkElement).href = element.href;
    this.target.head.append(copy);
    this.copies.set(element, { copy, rules });
    return copy;
  }

  private static copyAttribute(from: Element, to: Element, name: string): void {
    const value = from.getAttribute(name);
    if (value === null) to.removeAttribute(name);
    else if (to.getAttribute(name) !== value) to.setAttribute(name, value);
  }
}
