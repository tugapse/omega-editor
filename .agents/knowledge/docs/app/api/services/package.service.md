# PackageService (`src/app/api/services/package.service.ts`)

This service class manages all API interactions related to packages, including listing, creating, publishing, and installing packages within a user library or project context.

## Look here to
- How to list all available packages in the user's library?
- What is the endpoint for updating the description or name of an existing package?
- How do I upload a thumbnail image for a specific package?
- Where is the method to install a package into a specific project?
- How can I fetch the list of packages currently installed in a project?

## Not here
- The structure of the package data itself: defined in `../models/package.models`.
- The base URL configuration: sourced from `../api-url.token`.
- The specific response structure for deletion: defined by `MessageResponse`.

## How it works
### Listing all packages
1. Call `list()` which executes an HTTP GET request to `${this.apiUrl}/packages` to retrieve an array of `PackageResponse`.

### Creating a new package
1. Call `create(payload)` which executes an HTTP POST request to `${this.apiUrl}/packages` using the provided `CreatePackageRequest` payload.

### Publishing package contents
1. Call `publish(packageId, payload)` which executes an HTTP PUT request to `${this.apiUrl}/${packageId}/contents` using the `PackageContentsRequest` payload.

### Describing a package
1. Call `describe(packageId, payload)` which executes an HTTP PATCH request to `${this.apiUrl}/${packageId}` with the provided metadata payload.

### Deleting a package
1. Call `delete(packageId)` which executes an HTTP DELETE request to `${this.apiUrl}/${packageId}`.

### Fetching package thumbnail
1. Call `picture(packageId)` which executes an HTTP GET request to `${this.apiUrl}/${packageId}/thumbnail` expecting a `Blob` response.

### Saving a package thumbnail
1. Call `savePicture(packageId, image)` which executes an HTTP PUT request to `${this.apiUrl}/${packageId}/thumbnail`, setting the `Content-Type` header based on the input `Blob`'s type.

### Getting installed packages for a project
1. Call `installed(projectId)` which executes an HTTP GET request to `${this.apiUrl}/projects/${projectId}/packages` to retrieve an array of `PackageInstallResponse`.

### Installing/Updating a package in a project
1. Call `install(projectId, packageId)` which executes an HTTP POST request to `${this.apiUrl}/projects/${projectId}/packages/${packageId}`.

## Changing it
### Changing the API endpoint for package listing
1. Modify the `url` property initialization to point to the new base path.
2. Update the `list()` method to use the new URL structure.

### Adding a new package operation (e.g., searching)
1. Define a new method signature in `PackageService` matching the required HTTP verb and endpoint path.
2. Implement the HTTP call using `this.http` and ensure the expected return type is used.

## Contracts & pitfalls
- The `savePicture` method requires the input `Blob` to have a valid `image.type` property to correctly set the `Content-Type` header.
- The `install` method uses a POST request with a `null` body; ensure the backend expects this structure for installation/update actions.
- All methods rely on the `API_URL` being correctly configured in `../api-url.token`.

## Configuration
No configuration.
