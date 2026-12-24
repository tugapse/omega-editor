import { inject, Injectable, signal } from '@angular/core';
import { PageRequest } from '@editor/shell/embedded-page/embedded-page';
import { WindowService } from '@editor/shell/window/window.service';
import { AppUrl } from 'src/app/app-url';
import { currentLocale, scoped } from '../../i18n/i18n';
import { GuideWindow } from './guide-window/guide-window';

const tr = scoped('help');
const FIRST_PAGE = 'start/first-project';

/** The editor's guide (built from help/ by scripts/help.mjs), in a window or in a browser tab. */
@Injectable({ providedIn: 'root' })
export class EditorGuide {
  private readonly windows = inject(WindowService);
  /** The page asked for last. */
  readonly page = signal<PageRequest>({ url: EditorGuide.url() });

  static url(page = FIRST_PAGE): string {
    return AppUrl.to(`assets/help/${currentLocale()}/${page}.html`);
  }

  /** Without a page, brings back the open guide where it was. */
  open(page?: string): void {
    if (page) this.page.set({ url: EditorGuide.url(page) });
    this.windows.openOnce({ component: GuideWindow, kind: 'guide', title: tr('title.guide'), iconName: 'fa-circle-question', footer: '' });
  }

  openInTab(page?: string): void {
    window.open(EditorGuide.url(page), '_blank', 'noopener');
  }
}
