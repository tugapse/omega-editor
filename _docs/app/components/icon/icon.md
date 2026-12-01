## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Icon | [app/components/icon/icon.ts](/app/components/icon/icon.ts) |

This component is responsible for rendering a standardized icon element within the application interface. It abstracts the visual representation of an icon, allowing developers to easily display predefined icons across different parts of the UI without needing to manage the underlying icon asset or styling directly.

It functions as a reusable, presentational UI component. It receives configuration via inputs to control the icon's appearance, such as its name, size, and whether it should behave as a clickable button or if it should be highlighted as selected.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `iconName` | Input | The string identifier for the icon to be displayed (default: 'fa-file-invoice-dollar'). |
| `iconSize` | Input | The desired pixel size for the rendered icon (default: 12). |
| `isButton` | Input | Boolean flag determining if the icon should render with button-like styling. |
| `isSelected` | Input | Boolean flag indicating the selected state of the icon. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies on its template (`./icon.html`) and styles (`./icon.scss`) to render the icon based on the provided `@Input()` properties (`iconName`, `iconSize`, `isButton`, `isSelected`). It uses `ChangeDetectionStrategy.Eager` to ensure immediate updates upon input changes.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** None