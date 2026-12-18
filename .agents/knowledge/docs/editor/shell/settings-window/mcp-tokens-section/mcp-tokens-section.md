# McpTokensSection (`editor/shell/settings-window/mcp-tokens-section/mcp-tokens-section.ts`)

This component manages the display, creation, and revocation of Personal Access and OAuth tokens associated with the MCP endpoint URL.

## Look here to
- How to refresh the list of tokens displayed in the settings window
- Where to change the default expiry days for a newly created token
- How to trigger the creation of a new token using the input fields
- What the MCP endpoint URL is set to in this component
- How token revocation is handled after a user action

## Not here
- The structure or definition of an API token: see [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The underlying logic for listing or creating tokens: see [app/api/services/token.service.md](/app/api/services/token.service.md).
- Internationalization strings: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initial Load
1. `ngOnInit` calls `refresh()`.
2. `refresh()` sets `loading` to true and `error` to null.
3. It calls `this.tokenService.listTokens()` via `firstValueFrom`.
4. If successful, `tokens` signal is updated with the returned tokens.
5. If an error occurs, `error` signal is set using the translated string for load failure.
6. `loading` is set to false in `finally`.

### Creating a Token
1. `createToken()` is called, checking if `newName` is non-empty and `creating` is false.
2. `creating` is set to true and `error` is cleared.
3. It calls `this.tokenService.createToken()` with the name and `expiresInDays`.
4. If successful, `createdSecret` is set to the token value, `newName` is cleared, and `refresh()` is called to update the list.
5. If an error occurs, `error` is set using the translated string for creation failure.
6. `creating` is set to false in `finally`.

### Revoking a Token
1. `revoke()` is called, clearing any existing `error`.
2. It calls `this.tokenService.revokeToken(token.id)` via `firstValueFrom`.
3. If successful, the token is removed from the `tokens` signal array.
4. If an error occurs, `error` is set using the translated string for revocation failure.

### Copying Text
1. `copyText()` attempts to write the provided `text` to the clipboard using `navigator.clipboard.writeText()`.
2. If successful, `copied` is set to the specified `kind` ('url' or 'token').
3. A 2000ms timeout is set to reset `copied` to null if it hasn't been overwritten.
4. If the Clipboard API is unavailable, the operation fails silently.

## Changing it
### Modifying the MCP Endpoint URL
1. Change the definition of `this.mcpUrl` in `McpTokensSection`.
2. If the logic needs to be dynamic based on runtime conditions, consider moving the URL resolution logic to a service.

### Changing Token Creation Defaults
1. Adjust the initial value of `this.expiresInDays` in `McpTokensSection`.
2. If the default needs to be configurable per user, introduce a configuration reading mechanism (e.g., reading from a service or environment).

## Contracts & pitfalls
- The component relies on `window.location.origin` being available for `mcpUrl` calculation, which is guarded by `typeof window !== 'undefined'`.
- `createToken` relies on `expiresInDays` being a finite number; if it is not, it defaults to 90 days in `onDaysChange`.
- The `refresh` method assumes `tokenService.listTokens()` returns an object containing a `tokens` array.
- The `copyText` method silently fails if `navigator.clipboard` is unavailable.

## Configuration
No configuration.
