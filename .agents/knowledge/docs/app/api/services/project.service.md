# ProjectService (`src/app/api/services/project.service.ts`)

This service manages all HTTP interactions with the backend API concerning project lifecycle operations, including creation, retrieval, updating, and deletion.

## Look here to
- How do I create a new project using `createProject`?
- Where is the endpoint to list all available project templates?
- What is the flow for duplicating an existing project via `duplicateProject`?
- How can I retrieve the asset index for a specific project using `getProjectAssets`?
- What is the correct way to import a project from a file using `importProject`?
- Where is the method to mark a project scene as recently opened?

## Not here
- The specific data structures for requests and responses are defined in `../models/omega-api.models`.
- The base URL for the API is sourced from `../api-url.token` as `API_URL`.
- The actual HTTP request execution is handled by the injected `HttpClient`.

## How it works
### Creating a Project
1. Call `createProject(payload)`: Sends a POST request to `${this.apiUrl}/projects` with the `CreateProjectRequest` payload, returning `Observable<ProjectResponse>`.

### Listing Templates
1. Call `listTemplates()`: Sends a GET request to `${this.apiUrl}/project-templates`, returning `Observable<ProjectTemplate[]>`.

### Listing Projects
1. Call `listProjects()`: Sends a GET request to `${this.apiUrl}/projects`, returning `Observable<ProjectResponse[]>`.

### Retrieving a Specific Project
1. Call `getProjectById(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}`, returning `Observable<ProjectResponse>`.

### Retrieving Project Assets
1. Call `getProjectAssets(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/assets`, returning `Observable<ProjectAssetIndexResponse>`.

### Updating a Project
1. Call `updateProject(projectId, payload)`: Sends a PATCH request to `${this.projectsUrl}/${projectId}` with the `UpdateProjectRequest` payload, returning `Observable<ProjectResponse>`.

### Duplicating a Project
1. Call `duplicateProject(projectId, name)`: Sends a POST request to `${this.projectsUrl}/${projectId}/duplicate`. If `name` is provided, it sends `{ name }` as the body; otherwise, it sends `{}`. Returns `Observable<ProjectResponse>`.

### Exporting a Project
1. Call `exportProject(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/export` with `responseType: 'blob'`, returning `Observable<Blob>`.

### Importing a Project
1. Call `importProject(file, name)`: Constructs a `FormData` object, appends the `file` and optionally `name`, and sends a POST request to `${this.projectsUrl}/import`, returning `Observable<ProjectResponse>`.

### Getting Template Preview
1. Call `getTemplatePreview(templateId)`: Sends a GET request to `${this.apiUrl}/project-templates/${templateId}/preview` with `responseType: 'blob'`, returning `Observable<Blob>`.

### Getting Project Thumbnail
1. Call `getThumbnail(projectId)`: Sends a GET request to `${this.projectsUrl}/${projectId}/thumbnail` with `responseType: 'blob'`, returning `Observable<Blob>`.

### Marking Project Opened
1. Call `markOpened(projectId, sceneId)`: Sends a POST request to `${this.projectsUrl}/${projectId}/opened` with `{ sceneId }` in the body, returning `Observable<ProjectResponse>`.

### Deleting a Project
1. Call `deleteProject(projectId)`: Sends a DELETE request to `${this.projectsUrl}/${projectId}`, returning `Observable<MessageResponse>`.

## Changing it
### Modifying Project Creation Endpoint
1. Update the `CreateProjectRequest` structure in `../models/omega-api.models` if new fields are required.
2. Modify the `createProject` method in `src/app/api/services/project.service.ts` if the API endpoint behavior changes.

### Changing Project Deletion Logic
1. Verify the expected return type (`MessageResponse`) in `../models/omega-api.models`.
2. Adjust the `deleteProject` method call in `src/app/api/services/project.service.ts` if the API requires different headers or body content for deletion.

## Contracts & pitfalls
- The service relies on `API_URL` being correctly configured in `../api-url.token` to form valid endpoints.
- `exportProject` and `getTemplatePreview` expect the backend to return a `Blob` when `responseType: 'blob'` is set.
- `importProject` requires the input `File` object to be correctly structured for `FormData` appending.
- `getThumbnail` relies on the API returning a 404 if no scene has a thumbnail, which is handled by the Observable stream.

## Configuration
No configuration.
