import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { WindowService } from '@editor/shell/window/window.service';

/** What kind of window the whole code editor is. */
export const CODE_WINDOW_KIND = 'code';

/** The code editor is in one place at a time: its window comes to the front instead of the page. */
export const codeWindowGuard: CanActivateFn = () => !inject(WindowService).focusKind(CODE_WINDOW_KIND);
