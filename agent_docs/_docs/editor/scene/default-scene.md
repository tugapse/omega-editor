## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| createDefaultScene | [src/editor/scene/default-scene.ts](/src/editor/scene/default-scene.ts) |

This component is responsible for constructing a standardized, functional scene object within the game engine environment. Its primary responsibility is to initialize a `Scene` instance and populate it with essential lighting elements—specifically an ambient light and a directional light—to ensure that any geometry added to the scene is properly illuminated upon creation.

This function serves as a foundational factory method within the scene management layer of the application. It acts as a default template, allowing other parts of the application, such as scene loaders or level managers, to quickly instantiate a scene that is immediately ready for rendering without requiring manual setup of core lighting components.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| createDefaultScene | Function | Creates and returns a fully initialized `Scene` object, setting its name and adding default ambient and directional lights. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The function initializes a new `Scene` object, assigns it a provided name, and then instantiates two light entities: an `Ambient light` and a `Directional light`. The directional light's color is set to white, and its transform is rotated to a specific orientation (50, -30, 0) before both are added to the scene entity list.
- **Side Effects:** Mutates the state of the returned `Scene` object by adding light entities to it.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [omega-game-engine](/omega-game-engine.md)