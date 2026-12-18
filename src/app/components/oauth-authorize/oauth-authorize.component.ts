import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../api/services/auth.service';
import { TokenService } from '../../api/services/token.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.oauth_authorize');

/**
 * OAuth 2.1 + PKCE consent page opened by remote MCP clients.
 * Checks the browser's existing Omega session; requires sign-in before allowing approval.
 */
@Component({
  selector: 'app-oauth-authorize',
  standalone: true,
  templateUrl: './oauth-authorize.component.html',
  styleUrl: './oauth-authorize.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OAuthAuthorizeComponent implements OnInit {
  protected readonly tr = tr;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly tokens = inject(TokenService);

  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly loggedIn = signal(false);
  readonly error = signal<string | null>(null);
  readonly clientName = signal('');
  readonly scopes = signal<string[]>([]);

  private clientId = '';
  private redirectUri = '';
  private codeChallenge = '';
  private codeChallengeMethod = 'S256';
  private state = '';

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    this.clientId = params.get('client_id') ?? '';
    this.redirectUri = params.get('redirect_uri') ?? '';
    this.codeChallenge = params.get('code_challenge') ?? '';
    this.codeChallengeMethod = params.get('code_challenge_method') ?? 'S256';
    this.state = params.get('state') ?? '';

    const rawScope = (params.get('scope') ?? '').trim();
    const requestedScopes = rawScope ? rawScope.split(/\s+/).filter(Boolean) : [];

    if (!this.clientId || !this.redirectUri || !this.codeChallenge) {
      this.error.set(tr('error.invalid_request'));
      this.loading.set(false);
      return;
    }

    if (!this.auth.isLoggedIn()) {
      this.loggedIn.set(false);
      this.loading.set(false);
      return;
    }

    this.loggedIn.set(true);
    try {
      const info = await firstValueFrom(this.tokens.getOAuthClient(this.clientId));
      this.clientName.set(info.clientName);
      this.scopes.set(requestedScopes.length > 0 ? requestedScopes : info.availableScopes.filter((s) => s !== 'projects:delete'));
    } catch {
      this.error.set(tr('error.client_load_failed'));
    } finally {
      this.loading.set(false);
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  async approve(): Promise<void> {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.error.set(null);
    try {
      const res = await firstValueFrom(this.tokens.approveOAuth({
        client_id: this.clientId,
        redirect_uri: this.redirectUri,
        code_challenge: this.codeChallenge,
        code_challenge_method: this.codeChallengeMethod,
        state: this.state || undefined,
        scopes: this.scopes(),
      }));
      window.location.assign(res.redirectTo);
    } catch {
      this.error.set(tr('error.approve_failed'));
      this.submitting.set(false);
    }
  }

  deny(): void {
    if (!this.redirectUri) {
      this.router.navigate(['/home']);
      return;
    }
    const sep = this.redirectUri.includes('?') ? '&' : '?';
    const qs = new URLSearchParams({ error: 'access_denied' });
    if (this.state) qs.set('state', this.state);
    window.location.assign(`${this.redirectUri}${sep}${qs.toString()}`);
  }
}
