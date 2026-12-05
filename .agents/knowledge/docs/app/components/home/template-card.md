## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TemplateCard | /app/components/home/template-card.ts |

This component is responsible for rendering a visual card representation of a specific project template within the application interface. It encapsulates the display logic for a template's name, description, and a representative icon or preview image, making it a reusable UI element for browsing available templates.

It functions as a presentation component, consuming data provided via an input property (`template`). It relies on the [ProjectService](/app/components/home/template-card.md) to handle asynchronous operations, specifically fetching a preview for the template, thereby integrating the display layer with the application's data fetching services.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TemplateCard` | Class | Renders a single template card. Requires a `ProjectTemplate` input. |
| `template` | Input | Required input providing the `ProjectTemplate` object to be displayed. |
| `icon` | Computed | Returns the appropriate icon class string based on the template's ID, defaulting to 'fa-cube'. |
| `fetch` | Function | Returns a function that calls `ProjectService.getTemplatePreview` for the current template's ID. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `computed` function to derive the correct icon class from a static map (`TEMPLATE_ICONS`) based on the input template's ID. It injects `ProjectService` to expose a method (`fetch`) that initiates a template preview request.
- **Side Effects:** The `fetch` method interacts with the network via the injected `ProjectService` to retrieve template preview data.
- **Error Handling:** No explicit error handling is shown for the data fetching mechanism, relying on the underlying service implementation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [ProjectTemplate](/app/components/home/template-card.ts), [ProjectService](/app/components/home/template-card.ts), [Picture](/app/components/home/template-card.ts)
