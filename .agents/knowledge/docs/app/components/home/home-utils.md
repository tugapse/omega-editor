## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| home-utils | /app/components/home/home-utils.ts |

This component provides a collection of utility functions designed to manipulate, filter, sort, and summarize project data structures. Its primary responsibility is to encapsulate business logic related to project metadata, such as determining project activity, applying search queries, and generating display-friendly strings from complex data models.

This module serves as a utility layer within the application architecture, specifically supporting the presentation and management of project listings, likely within a dashboard or home view. It operates on the `ProjectResponse` model imported from [omega-api.models](/api/models/omega-api.models.md), allowing components to interact with raw API data in a structured, predictable manner before rendering.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ProjectSort` | Type | Defines valid sorting criteria for projects: 'recent', 'name', or 'created'. |
| `ProjectView` | Type | Defines valid view modes for projects: 'grid' or 'list'. |
| `isArchived` | Function | Checks if a given `ProjectResponse` has a status of 'archived'. |
| `lastActivity` | Function | Determines the most recent timestamp between a project's `lastOpenedAt` and `updatedAt`. |
| `filterProjects` | Function | Filters an array of `ProjectResponse` objects based on a text query and an archive visibility flag. |
| `sortProjects` | Function | Sorts an array of `ProjectResponse` objects according to the specified `ProjectSort` criteria. |
| `continueProjects` | Function | Selects a maximum number of active, recent projects that have specific activity markers. |
| `projectSummary` | Function | Generates a concise summary string for a project, including scene count and file size. |
| `sceneToOpen` | Function | Determines the most logical scene to open within a project based on last opened, start scene, or most recently updated scene. |
| `relativeTime` | Function | Converts an ISO date string into a human-readable relative time string (e.g., "5 min ago"). |
| `projectNameError` | Function | Validates a proposed project name against length constraints and existing names in the provided list. |
| `sceneFileName` | Function | Converts a scene name into its corresponding file name, ensuring the `.scene` extension is present. |
| `sceneDisplayName` | Function | Strips the `.scene` extension from a given scene file name to get a display name. |
| `sceneNameError` | Function | Validates a proposed scene name against emptiness, illegal characters, and existing scene names. |
| `freeCopyName` | Function | Generates a unique name by appending sequential numbers if a base name already exists in a list of taken names. |
| `projectHue` | Function | Calculates a deterministic hue value (0-359) based on the project's unique ID. |
| `projectInitials` | Function | Generates a two-letter abbreviation from a project's name, handling single-word names. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The functions implement various data transformation algorithms: string comparisons for sorting, filtering based on boolean and string inclusion checks, date arithmetic for relative time calculation, and deterministic hashing/string manipulation for generating IDs and names.
- **Side Effects:** None. The component is purely functional, operating only on input parameters.
- **Error Handling:** `relativeTime` handles invalid ISO date strings by returning an empty string. `projectNameError` and `sceneNameError` return `null` upon successful validation or a descriptive error string upon failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-api.models](/api/models/omega-api.models.md)
