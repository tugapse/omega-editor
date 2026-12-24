import { inject, Injectable } from '@angular/core';
import { EditorGuide } from './editor-guide.service';
import { helpPageAt } from './help-topics';

/** F1: the guide's page about what is under the pointer, or has the focus. */
@Injectable({ providedIn: 'root' })
export class HelpKey {
  private readonly guide = inject(EditorGuide);

  /** Starts listening; returns what stops it. */
  listen(): () => void {
    const press = (event: KeyboardEvent) => this.press(event);
    document.addEventListener('keydown', press);
    return () => document.removeEventListener('keydown', press);
  }

  private press(event: KeyboardEvent): void {
    if (event.key !== 'F1' || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    const target = event.target as Element | null;
    // In the code editor F1 opens its list of commands.
    if (target?.closest?.('.monaco-editor')) return;
    event.preventDefault();
    if (event.repeat) return;
    const page = helpPageAt(HelpKey.underPointer(target?.ownerDocument ?? document)) ?? helpPageAt(target);
    // The windows live in the scene editor: elsewhere the guide gets a tab.
    if (document.querySelector('app-editor')) this.guide.open(page);
    else this.guide.openInTab(page);
  }

  private static underPointer(page: Document): Element | null {
    return [...page.querySelectorAll(':hover')].at(-1) ?? null;
  }
}
