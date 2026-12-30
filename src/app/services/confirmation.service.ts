import { Injectable } from '@angular/core';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import { scoped } from '../../i18n/i18n';

const tr = scoped('app.services.confirmation');

/**
 * @interface ConfirmationRequest
 * @description Defines the structure for a request sent to the confirmation service.
 */
export interface ConfirmationRequest {
  /** The title displayed in the confirmation dialog. */
  title: string;
  /** The main message content of the confirmation dialog. */
  message: string;
  /** Optional text to display on the confirmation button. Defaults to translation. */
  confirmText?: string;
  /** Optional text to display on the cancel button. Defaults to translation. */
  cancelText?: string;
}

/**
 * @class ConfirmationService
 * @description Manages the lifecycle of displaying and responding to user confirmation dialogs across the application.
 * It uses RxJS Subjects to broadcast the request and receive the final boolean result.
 * @injectable
 * @providesIn root
 */
@Injectable({
  providedIn: 'root',
})
export class ConfirmationService {
  /** Subject used to broadcast the confirmation request details to subscribers. */
  private confirmationRequestSubject = new Subject<ConfirmationRequest>();
  /** Subject used to hold and eventually emit the boolean result of the current confirmation request. */
  private currentResultSubject: Subject<boolean> | null = null;

  /** Observable stream exposing the details of the latest confirmation request. */
  public confirmationRequest$ = this.confirmationRequestSubject.asObservable();

  /**
   * Initiates a confirmation dialog request.
   * @param request The ConfirmationRequest object containing dialog details.
   * @returns An Observable that emits the final boolean result (true for confirm, false for cancel) when the user responds.
   */
  public confirm(request: ConfirmationRequest): Observable<boolean> {
    if (this.currentResultSubject) {
      this.currentResultSubject.complete();
    }
    this.currentResultSubject = new Subject<boolean>();

    this.confirmationRequestSubject.next({
      title: request.title,
      message: request.message,
      confirmText: request.confirmText || tr('button.confirm'),
      cancelText: request.cancelText || tr('button.cancel'),
    });
    return this.currentResultSubject.asObservable();
  }

  /** Opens the confirmation modal and resolves to true if confirmed, false if cancelled. */
  public ask(request: ConfirmationRequest): Promise<boolean> {
    return firstValueFrom(this.confirm(request), { defaultValue: false });
  }

  /** Asks the user to confirm discarding unsaved changes. */
  public confirmDiscard(message: string): Promise<boolean> {
    return this.ask({
      title: tr('title.unsaved_changes'),
      message,
      confirmText: tr('button.discard'),
      cancelText: tr('button.cancel'),
    });
  }

  /** Asks the user to confirm a destructive or irreversible action. */
  public confirmAction(message: string, title = tr('title.confirm')): Promise<boolean> {
    return this.ask({ title, message });
  }

  /**
   * Notifies the service that the user has responded to the currently displayed confirmation dialog.
   * @param result True if the user confirmed, false if the user cancelled.
   * @returns void
   */
  public respond(result: boolean): void {
    if (this.currentResultSubject) {
      this.currentResultSubject.next(result);
      this.currentResultSubject.complete();
      this.currentResultSubject = null;
    }
  }
}