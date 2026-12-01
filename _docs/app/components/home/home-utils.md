## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **home-utils** | [app/components/home/home-utils.ts](/app/components/home/home-utils.ts) |

This utility module provides a collection of helper functions for managing, filtering, sorting, and summarizing project data retrieved from the API. It encapsulates business logic related to project state, such as determining if a project is archived, calculating its last activity time, and generating descriptive summaries.

This component functions as a core utility layer within the application's data processing pipeline. It takes raw data structures, like `ProjectResponse` from [../../api/models/omega-api.models](/../../api/models/omega-api.models.md), and transforms them into presentation-ready or logically filtered sets, supporting features like project browsing and selection.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ProjectSort` | Type | Defines valid sorting criteria for projects: 'recent', 'name', or 'created'. |
| `ProjectView` | Type | Defines valid view modes for projects: 'grid' or 'list'. |
| `isArchived` | Function | Checks if a given `ProjectResponse` has a status of 'archived'. |
| `lastActivity` | Function | Determines the most recent timestamp between a project's `lastOpenedAt` and `updatedAt`. |
| `filterProjects` | Function | Filters an array of projects based on a text query and an option to include archived projects. |
| `sortProjects` | Function | Sorts an array of projects based on the specified `ProjectSort` criteria. |
| `continueProjects` | Function | Selects a maximum number of non-archived, recently active projects that have scene data. |
| `projectSummary` | Function | Generates a concise summary string for a project, including scene count and file size, using a provided byte formatter. |
| `sceneToOpen` | Function | Determines the most appropriate scene to open within a project, prioritizing the last opened scene, then the start scene, or the most recently updated scene. |
| `relativeTime` | Function | Converts an ISO date string into a human-readable relative time string (e.g., "5 min ago"). |
| `projectNameError` | Function | Validates a proposed project name against length limits and existing names in the provided list. |
| `sceneFileName` | Function | Converts a display name into its corresponding file name format, ensuring the `.scene` extension is present. |
| `sceneDisplayName` | Function | Strips the `.scene` extension from a file name to get the display name. |
| `sceneNameError` | Function | Validates a proposed scene name against emptiness, illegal characters, and existing scene names. |
| `freeCopyName` | Function | Generates a unique name by appending sequential numbers to a base name if it already exists in a list of taken names. |
| `projectHue` | Function | Calculates a deterministic, consistent hue value (0-359) based on a project's ID string. |
| `projectInitials` | Function | Generates a short, standardized two-letter abbreviation (initials) from a project's full name. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Functions implement specific data transformations: `filterProjects` uses array filtering based on query matching and archive status; `sortProjects` uses localeCompare for complex sorting logic based on name, creation date, or last activity; `relativeTime` calculates time differences between the input ISO string and the current time.
- **Side Effects:** None. All operations are pure functions operating on input data structures.
- **Error Handling:** `relativeTime` handles invalid ISO date strings by returning an empty string. `projectNameError` and `sceneNameError` return error strings or `null` upon validation failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [../../api/models/omega-api.models](/../../api/models/omega-api.models.md)