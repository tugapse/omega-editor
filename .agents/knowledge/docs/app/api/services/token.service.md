# TokenService (`app/api/services/token.service.ts`)

This service provides the API client methods for managing Personal Access Tokens and handling OAuth 2.1 consent flows via HTTP requests.

## Look here to
- How do I call the endpoint to list all user tokens?
- Where do I send a request to create a new Personal Access Token?
- How can I revoke an existing token using its ID?
- What is the endpoint structure for OAuth client information retrieval?
- How is the OAuth authorization process initiated via this service?

## Not here
- The specific structure of the token list response: defined in `../models/omega-api.models`.
- The base URL configuration for API endpoints: defined in `../api-url.token`.
- The specific request/response bodies for token creation or OAuth authorization: defined in `../models/omega-api.models`.

## How it works
### Listing Tokens
1. `listTokens()` calls `this.http.get<ApiTokenListResponse>` against `${this.apiUrl}/users/me/tokens` to retrieve the list of tokens.

### Creating a Token
1. `createToken(payload: CreateApiTokenRequest)` calls `this.http.post<CreatedApiTokenResponse>` sending the `payload` to `${this.apiUrl}/users/me/tokens`.

### Revoking a Token
1. `revokeToken(tokenId: string)` calls `this.http.delete<MessageResponse>` targeting `${this.apiUrl}/users/me/tokens/${tokenId}`.

### Getting OAuth Client Info
1. `getOAuthClient(clientId: string)` calls `this.http.get<OAuthClientInfoResponse>` against `${this.apiUrl}/oauth/clients/${encodeURIComponent(clientId)}`.

### Approving OAuth
1. `approveOAuth(payload: OAuthAuthorizeRequest)` calls `this.http.post<OAuthAuthorizeResponse>` sending the `payload` to `${this.apiUrl}/oauth/authorize`.

## Changing it
### Modifying Token Listing Endpoint
1. Update the path used in `listTokens()` if the API endpoint changes.
2. Ensure the expected return type `ApiTokenListResponse` in `../models/omega-api.models` is updated if the response structure changes.

### Changing OAuth Authorization Payload
1. Modify the structure of the `OAuthAuthorizeRequest` object if the required parameters change.
2. Update the corresponding model definition in `../models/omega-api.models`.

## Contracts & pitfalls
- The `tokenId` passed to `revokeToken` must correspond to a valid token ID on the server.
- Client IDs passed to `getOAuthClient` are URL-encoded before being used in the request path.
- The service relies on `API_URL` from `../api-url.token` being correctly configured for the target environment.

## Configuration
No configuration.
