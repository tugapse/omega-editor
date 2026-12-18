# UserService (`src/app/api/services/user.service.ts`)

This service handles all HTTP interactions related to fetching and modifying the authenticated user's profile and preferences via the backend API.

## Look here to
- How do I fetch the current user's profile data?
- Where do I send partial updates to the user's profile?
- How do I retrieve the user's current settings or preferences?
- What is the endpoint for completely replacing the user's preferences?

## Not here
- The structure of the `UserResponse` or `UserPreferences` objects ([../models/omega-api.models.md](../models/omega-api.models.md)).
- The base URL configuration for the API ([../api-url.token.md](../api-url.token.md)).

## How it works
### Retrieving User Profile
1. `getMe()` calls `this.http.get<UserResponse>(this.userUrl)` to fetch the profile from `/api/users/me`.

### Partially Updating User Profile
1. `updateMe(payload)` calls `this.http.patch<UserResponse>(this.userUrl, payload)` to send the partial update payload to `/api/users/me`.

### Retrieving User Preferences
1. `getPreferences()` calls `this.http.get<UserPreferences>(`${this.userUrl}/preferences`)` to fetch preferences from `/api/users/me/preferences`.

### Fully Updating User Preferences
1. `updatePreferences(payload)` calls `this.http.put<UserPreferences>(`${this.userUrl}/preferences`, payload)` to send the complete replacement payload to `/api/users/me/preferences`.

## Changing it
### Changing the User Profile Endpoint
1. Modify `this.userUrl` initialization if the base path for user endpoints changes.
2. Update the implementation of `getMe()` or `updateMe()` if the required HTTP method or path segment changes.

### Modifying Preference Update Logic
1. If the preference update requires a different HTTP verb or endpoint, change the call within `updatePreferences()`.
2. Ensure the input `payload` type matches the expected structure defined in `UserPreferences` from [../models/omega-api.models.md](../models/omega-api.models.md).

## Contracts & pitfalls
- All methods implicitly rely on an `HttpInterceptor` to provide the necessary `Authorization` header.
- `updateMe` expects a partial update payload conforming to `UpdateUserRequest`.
- `updatePreferences` expects a complete replacement payload conforming to `UserPreferences`.
- The service assumes `API_URL` is correctly configured via injection.

## Configuration
No configuration.
