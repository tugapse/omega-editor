## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Icon | [app/components/icon/icon.ts](/app/components/icon/icon.ts) |

This component is responsible for rendering a standardized icon within the application interface based on provided configuration. Its primary function is to abstract the display of various icons, allowing consuming components to easily specify which icon to show, its size, and its interactive state.

It functions as a presentational UI component, receiving configuration via inputs to control its appearance. It integrates into the application's view layer, relying on its template (`./icon.html`) and styling (`./icon.scss`) to render the final visual element.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `iconName` | Input | The name identifier for the icon to be displayed (default: 'fa-file-invoice-dollar'). |
| `iconSize` | Input | The desired display size of the icon in pixels (default: 12). |
| `isButton` | Input | Boolean flag indicating if the icon should be rendered as an interactive button element. |
| `isSelected` | Input | Boolean flag indicating the selected state of the icon. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular's `@Input()` decorators to bind external properties (`iconName`, `iconSize`, `isButton`, `isSelected`) to its internal rendering logic defined in its template. It uses `ChangeDetectionStrategy.Eager` to ensure immediate updates upon input changes.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [app/components/icon/icon.md](/app/components/icon/icon.md)
