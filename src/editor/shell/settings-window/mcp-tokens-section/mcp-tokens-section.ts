import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiTokenSummary } from 'src/app/api/models/omega-api.models';
import { TokenService } from 'src/app/api/services/token.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.shell.settings_window.mcp_tokens_section');

/**
 * Settings section for copying the MCP endpoint URL and managing Personal Access / OAuth tokens.
 */
@Component({
  selector: 'editor-mcp-tokens-section',
  standalone: true,
  templateUrl: './mcp-tokens-section.html',
  styleUrl: './mcp-tokens-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class McpTokensSection implements OnInit {
  protected readonly tr = tr;
  private readonly tokenService = inject(TokenService);

  readonly mcpUrl = typeof window !== 'undefined' ? `${window.location.origin}/mcp` : '/mcp';
  readonly tokens = signal<ApiTokenSummary[]>([]);
  readonly loading = signal(true);
  readonly creating = signal(false);
  readonly error = signal<string | null>(null);
  readonly createdSecret = signal<string | null>(null);
  readonly copied = signal<'url' | 'token' | null>(null);
  readonly newName = signal('');
  readonly expiresInDays = signal<number>(90);

  async ngOnInit(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await firstValueFrom(this.tokenService.listTokens());
      this.tokens.set(res.tokens);
    } catch {
      this.error.set(tr('error.load_failed'));
    } finally {
      this.loading.set(false);
    }
  }

  onNameInput(event: Event): void {
    this.newName.set((event.target as HTMLInputElement).value);
  }

  onDaysChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    this.expiresInDays.set(Number.isFinite(val) ? val : 90);
  }

  async createToken(): Promise<void> {
    const name = this.newName().trim();
    if (!name || this.creating()) return;

    this.creating.set(true);
    this.error.set(null);
    this.createdSecret.set(null);
    try {
      const days = this.expiresInDays();
      const created = await firstValueFrom(
        this.tokenService.createToken({
          name,
          expiresInDays: days > 0 ? days : undefined,
        }),
      );
      this.createdSecret.set(created.token);
      this.newName.set('');
      await this.refresh();
    } catch {
      this.error.set(tr('error.create_failed'));
    } finally {
      this.creating.set(false);
    }
  }

  async revoke(token: ApiTokenSummary): Promise<void> {
    this.error.set(null);
    try {
      await firstValueFrom(this.tokenService.revokeToken(token.id));
      this.tokens.update((list) => list.filter((t) => t.id !== token.id));
    } catch {
      this.error.set(tr('error.revoke_failed'));
    }
  }

  async copyText(text: string, kind: 'url' | 'token'): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(kind);
      setTimeout(() => {
        if (this.copied() === kind) this.copied.set(null);
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  }
}
