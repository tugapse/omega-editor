# ProjectService (`src/app/api/services/project.service.ts`)

This service class encapsulates all HTTP interactions with the backend API related to project management, including creation, retrieval, updating, and deletion of projects.

## Look here to
- How do I create a new project using the API?
- Where is the endpoint to list all available project templates?
- How can I fetch the asset index for a specific project ID?
- Which method handles updating only specific fields of an existing project?
- How do I export a project as a zip file or import one from a file?
- What is the endpoint for checking the latest project revision using an ETag?

## Not here
- The specific data structures for requests and responses are defined in `../models/omega-api.models`.
- The base API URL is configured in `../api-url.token`.
- The actual HTTP request execution logic is handled by the injected `HttpClient`.

## How it works
### Creating a Project
1. Call `createProject(payload)`: Sends a POST request to `${this.projectsUrl}` with the `CreateProjectRequest` payload to receive a `ProjectResponse`.

### Listing Project Templates
1. Call `listTemplates()`: Sends a GET request to `${this.apiUrl}/project-templates` to receive an array of `ProjectTemplate[]`.

### Listing Projects
1. Call `listProjects()`: Sends a GET request to `${this.projectsUrl}` to receive an array of `ProjectResponse[]`.

### Retrieving a Specific Project
1. Call `getProjectById(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}` to receive a single `ProjectResponse`.

### Retrieving Project Assets
1. Call `getProjectAssets(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/assets` to receive a `ProjectAssetIndexResponse`.

### Updating a Project
1. Call `updateProject(projectId, payload)`: Sends a PATCH request to `${this.projectsUrl}/${projectId}` with the `UpdateProjectRequest` payload to receive the updated `ProjectResponse`.

### Duplicating a Project
1. Call `duplicateProject(projectId, name)`: Sends a POST request to `${this.projectsUrl}/${projectId}/duplicate`, optionally including a name in the body, to receive the new `ProjectResponse`.

### Exporting a Project
1. Call `exportProject(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/export` configured to return a `Blob`.

### Importing a Project
1. Call `importProject(file, name)`: Constructs a `FormData` object containing the `File` and optional `name`, then sends a POST request to `${this.projectsUrl}/import` to receive a `ProjectResponse`.

### Getting Template Preview
1. Call `getTemplatePreview(templateId)`: Sends a GET request to `${this.apiUrl}/project-templates/${templateId}/preview` configured to return a `Blob`.

### Getting Project Thumbnail
1. Call `getThumbnail(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/thumbnail` configured to return a `Blob`.

### Marking Scene Opened
1. Call `markOpened(projectId, sceneId)`: Sends a POST request to `${this.projectsUrl}/${projectId}/opened` with `{ sceneId }` to receive a `ProjectResponse`.

### Getting Project Revision
1. Call `getRevision(projectId, etag)`: Sends a GET request to `${this.projectsUrl}/${projectId}/revision`. If an `etag` is provided, it is sent via the `If-None-Match` header, and the response is observed as a full `HttpResponse`.

### Deleting a Project
1. Call `deleteProject(projectId)`: Sends a DELETE request to `${this.projectsUrl}/${projectId}` to receive a `MessageResponse`.

## Changing it
### Modifying Project Creation Payload
1. Update the `CreateProjectRequest` model in `../models/omega-api.models` if new fields are required.
2. Modify the `createProject` method signature or body in this file if the API endpoint requires different data handling.

### Altering Project Export/Import Logic
1. If the import/export mechanism needs to handle different file types, update the logic within `importProject` to correctly construct the `FormData` or handle the incoming `Blob` in `exportProject`.

## Contracts & pitfalls
- `getRevision` relies on the caller providing a valid ETag for conditional requests to function correctly.
- `exportProject` returns a `Blob`, meaning downstream consumers must handle binary data, not JSON.
- `importProject` requires the input `File` object to be correctly structured for `FormData` appending.
- `getThumbnail` returns a `Blob`, which implies the API endpoint might return a 404 if no thumbnail exists, which the caller must handle.

## Configuration
No configuration.
