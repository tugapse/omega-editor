# Package Models (`app/api/models/package.models.ts`)

This file defines the TypeScript interfaces used to structure data related to user packages, package contents requests, and package installation results within the API.

## Look here to
- define the structure for a package returned to the user (`PackageResponse`)
- specify the input required to create a new package from project assets (`CreatePackageRequest`)
- model the response when a package is successfully installed into a project (`PackageInstallResult`)
- define the request needed to retrieve the contents of a package based on project and asset IDs (`PackageContentsRequest`)

## Not here
- Logic for creating or installing packages: Handled by service/controller layers.
- Asset type definitions: Assumed to be known by the calling service.

## How it works
Definitions only: no runtime flow. This file defines four data structures: `PackageResponse`, `PackageContentsRequest`, `CreatePackageRequest`, and `PackageInstallResult`.

## Changing it
### Modifying PackageResponse fields
1. Update the `PackageResponse` interface to include or remove fields like `version`, `fileCount`, or `thumbnailAt`.
2. Ensure any consuming service or API endpoint that deserializes this response is updated to handle the new structure.

### Changing PackageInstallResult structure
1. Modify `PackageInstallResult` to change how installation metrics (`added`, `updated`) or script status (`scripts`) are reported.
2. Verify that the installation logic responsible for generating this response adheres to the new structure.

## Contracts & pitfalls
- `PackageResponse.version`: Must increment every time the underlying files change.
- `PackageResponse.sourceProjectId`: May be null if the original project is no longer accessible.
- `PackageInstallResult.scripts`: Boolean indicates if the package contains scripts requiring compilation.

## Configuration
No configuration.
