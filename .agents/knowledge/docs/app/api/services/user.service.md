# UserService (`src/app/api/services/user.service.ts`)

This service handles all HTTP interactions required to retrieve and modify the authenticated user's profile and preferences via the backend API.

## Look here to
- How do I fetch the current user's profile data?
- Where is the endpoint for updating only parts of the user profile?
- How can I retrieve the user's specific preferences settings?
- Which method should I use to completely overwrite the user preferences?

## Not here
- The structure of the `UserResponse` or `UserPreferences` objects ([../models/omega-api.models.md](../models/omega-api.models.md)).
- The base API URL configuration ([../api-url.token.md](../api-url.token.md)).

## How it works
### Retrieving User Profile
1. `getMe()` calls `this.http.get<UserResponse>(this.userUrl)` to fetch the user profile from `/api/users/me`.

### Partially Updating User Profile
1. `updateMe(payload: UpdateUserRequest)` calls `this.http.patch<UserResponse>(this.userUrl, payload)` to send partial updates to `/api/users/me`.

### Retrieving User Preferences
1. `getPreferences()` calls `this.http.get<UserPreferences>(`${this.userUrl}/preferences`)` to fetch preferences from `/api/users/me/preferences`.

### Fully Updating User Preferences
1. `updatePreferences(payload: UserPreferences)` calls `this.http.put<UserPreferences>(${this.userUrl}/preferences, payload)` to send a full replacement of preferences to `/api/users/me/preferences`.

## Changing it
### Changing the User Profile Endpoint
1. Modify `this.userUrl` definition in `UserService` if the base path changes.
2. Update the logic within `getMe()` or `updateMe()` if the required HTTP method or response type changes.

### Modifying Preference Endpoints
1. Update the path construction in `getPreferences()` or `updatePreferences()` if the API structure for preferences changes.
2. Ensure the payload types (`UserPreferences`) match the expected input/output for the respective `http.get` or `http.put` calls.

## Contracts & pitfalls
- All methods assume an `Authorization` header is present and correctly handled by an `HttpInterceptor`.
- `updateMe` expects a partial update payload (`UpdateUserRequest`) for a PATCH request.
- `updatePreferences` expects a complete replacement object (`UserPreferences`) for a PUT request.

## Configuration
No configuration.
