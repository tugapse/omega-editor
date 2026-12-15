import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { Router } from '@angular/router';
import { AuthService } from '../../api/services/auth.service';
import { UserService } from '../../api/services/user.service';
import { UserResponse } from '../../api/models/omega-api.models';
import { Icon } from '../icon/icon';
import { ThemeSelector } from "@editor/components/theme-selector/theme-selector";
import { LanguageSelector } from "@editor/components/language-selector/language-selector";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.user_bar');

/**
 * @component
 * @description Displays the user interface elements related to the current user,
 * such as user information, theme selection, and language selection.
 * It handles fetching and displaying the logged-in user's data.
 */
@Component({
  selector: 'app-user-bar',
  templateUrl: './user-bar.component.html',
  styleUrls: ['./user-bar.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [Icon, ThemeSelector, LanguageSelector]
})
export class UserBarComponent implements OnInit {
  /**
   * @property {string} tr - Translation scope for user bar elements.
   */
  protected readonly tr = tr;

  /**
   * @property {UserResponse | undefined} user - The currently logged-in user's data.
   */
  public user: UserResponse | undefined;

  /**
   * @constructor
   * @param {AuthService} authService - Service for authentication state management.
   * @param {UserService} userService - Service for fetching user-specific data.
   * @param {Router} router - Angular router for navigation.
   */
  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  /**
   * @method ngOnInit
   * @description Lifecycle hook executed after component initialization. It checks
   * if the user is logged in and fetches the user's profile data if so.
   */
  ngOnInit(): void {
    if (this.isLoggedIn()) {
      this.userService.getMe().subscribe({
        next: (user) => {
          this.user = user;
        },
        error: () => {
          // Handle cases where the token is invalid
          this.authService.logout();
        }
      });
    }
  }

  /**
   * @method isLoggedIn
   * @description Checks the authentication service to determine if a user is currently logged in.
   * @returns {boolean} True if the user is logged in, false otherwise.
   */
  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  /**
   * @method onLogout
   * @description Handles the user logout process. It calls the logout service,
   * clears the user data, and navigates the user to the login page.
   */
  onLogout(): void {
    this.authService.logout().subscribe(() => {
      this.user = undefined;
      // Using routerLink in the template is better for navigation,
      // but keeping programmatic navigation in case of side-effects after logout.
      this.router.navigate(['/login']);
    });
  }
}