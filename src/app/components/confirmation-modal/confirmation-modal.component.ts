import { Component, ElementRef, inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { Subscription } from 'rxjs';
import { ConfirmationService, ConfirmationRequest } from '../../services/confirmation.service';

import { PageInUse } from './page-in-use';

/**
 * @description Component responsible for displaying a confirmation modal to the user.
 * It subscribes to a confirmation request stream and handles user responses (confirm/cancel).
 */
@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [],
  templateUrl: './confirmation-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./confirmation-modal.component.scss']
})
export class ConfirmationModalComponent implements OnInit, OnDestroy {
  /** The current confirmation request object, or null if no request is active. */
  public request: ConfirmationRequest | null = null;
  /** Subscription object to manage the stream listener lifecycle. */
  private subscription: Subscription | null = null;
  private readonly page = new PageInUse(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => this.cancel());

  /**
   * @param confirmationService Service responsible for managing confirmation requests and responses.
   */
  constructor(private confirmationService: ConfirmationService) {}

  /**
   * Lifecycle hook called after component initialization.
   * Subscribes to the confirmation request stream to receive new requests.
   */
  ngOnInit(): void {
    this.subscription = this.confirmationService.confirmationRequest$.subscribe(request => {
      this.request = request;
      this.page.enter();
    });
  }

  /**
   * Lifecycle hook called before component destruction.
   * Unsubscribes from the confirmation request stream to prevent memory leaks.
   */
  ngOnDestroy(): void {
    this.page.leave();
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   * Handles the user confirming the action.
   * Notifies the service of the positive response and closes the modal.
   */
  confirm(): void {
    this.confirmationService.respond(true);
    this.close();
  }

  /**
   * Handles the user canceling the action.
   * Notifies the service of the negative response and closes the modal.
   */
  cancel(): void {
    this.confirmationService.respond(false);
    this.close();
  }

  /**
   * Clears the current request state, effectively closing the modal view.
   */
  close(): void {
    this.request = null;
    this.page.leave();
  }
}