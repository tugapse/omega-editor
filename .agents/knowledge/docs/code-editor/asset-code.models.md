# Asset Code Models (`code-editor/asset-code.models.ts`)

This file defines the TypeScript interfaces used to structure data payloads for file creation, content updates, workspace representation, and compilation results within the code editor context.

## Look here to
- define the structure for requesting the creation of a new file
- specify the data format returned when retrieving file content and language
- model the structure of errors encountered during code compilation
- represent the hierarchical structure of the entire workspace
- define the input payload for updating an existing file's content

## Not here
- The logic for performing file creation or content updates (handled by service layers).
- The actual implementation of code compilation (handled by external tools or services).

## How it works
Definitions only: no runtime flow. This file defines data structures used across the system for communication and state representation.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `CreateFileRequest` requires both `path` and `template` to be present for file creation.
- `UpdateFileContentRequest` requires both `path` and `content` to be present for content modification.
- `WorkspaceNode` structure relies on `relativePath` being accurate for navigation.
- `CompileResult` must correctly distinguish between `success: true` (with `message`) and `success: false` (with `errors`).

## Configuration
No configuration.
