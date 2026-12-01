## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TemplateCard** | [app/components/home/template-card.ts](/app/components/home/template-card.ts) |

This component is responsible for rendering a visual card representation of a specific project template. It displays the template's icon, name, and an optional description, providing a concise summary for selection within a larger interface. It utilizes Angular's input system to receive the necessary `ProjectTemplate` data for rendering.

Architecturally, `TemplateCard` functions as a presentation layer UI component. It relies on the `ProjectService` to handle asynchronous operations, specifically fetching a template preview when required. It consumes the `ProjectTemplate` model, which is defined in [../../api/models/omega-api.models](/../../api/models/omega-api.models.md), to drive its display logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `template` | Input | Required input providing the `ProjectTemplate` object to be displayed. |
| `icon` | Computed | Returns the appropriate icon class string based on the `template().id`, defaulting to 'fa-cube'. |
| `fetch` | Function | A method that calls `this.projects.getTemplatePreview(this.template().id)` to fetch the template preview data. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `computed` signal to derive the display icon from a static map (`TEMPLATE_ICONS`) based on the template ID. It exposes a `fetch` function that delegates the preview retrieval to the injected `ProjectService`.
- **Side Effects:** The component interacts with the network via the `ProjectService` when the `fetch` function is called to retrieve template previews.
- **Error Handling:** No explicit error handling logic is present in the component definition; it relies on the underlying `ProjectService` implementation for error management during the `fetch` call.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [../../api/models/omega-api.models](/../../api/models/omega-api.models.md), [../../api/services/project.service](/../../api/services/project.service.md), [./picture](/./picture.md)