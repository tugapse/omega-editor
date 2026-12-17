import { HttpErrorResponse } from '@angular/common/http';
import { scoped } from '../i18n/i18n';

const tr = scoped('editor.asset_explorer.assets_explorer');

/** What to tell the user about an error. */
export class ErrorText {
  /**
   * Generates a user-friendly error message from an HTTP error response or a fallback string.
   * @param err The error object received from the HTTP request.
   * @param fallback A default message to use if the error cannot be parsed.
   * @returns A formatted error string.
   */
  static of(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const detail = err.error?.detail ?? err.error?.message;
      if (typeof detail === 'string' && detail) return detail;
      if (err.status === 0) return tr('status.server_unreachable');
    }
    return fallback;
  }
}
