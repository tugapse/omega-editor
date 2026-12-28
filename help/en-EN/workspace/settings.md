# Settings

One window has all the settings: those of your editor, those of the project, and the quality of the picture. Open it with {{editor.editor_main_menu.menu.edit}} ▸ {{editor.editor_main_menu.menu.settings}}. The project's settings are also on the project's page, before you open the editor.

![The settings window on the page of a 2D project](settings.webp)

## Which settings go where

| Page | Who it changes things for |
| --- | --- |
| {{editor.settings_window.section.viewport_camera}} | Only you, in this browser |
| {{editor.settings_window.section.mcp_tokens}} | Your account. See [AI assistants](../code/ai-assistants.md) |
| {{editor.settings_window.section.project}} | The whole project, and the game |
| {{editor.settings_window.section.project_sound}} | The whole project, and the game. See [Sound](../animation/sound.md) |
| {{editor.settings_window.section.engine_quality}} | You, the open scene or the project, depending on the tab |

## Your view of the scene

{{editor.settings_window.section.viewport_camera}} is about the editor's camera, never the game's. Change how fast it moves and turns, how far it sees, and which mouse buttons look around and pan. Changes apply at once, and {{editor.settings_window.button.reset}} goes back to the defaults.

## Project settings

{{editor.project.project_settings_window.title.kind_of_game}} says if the project is 2D or 3D. The other settings on the page follow it:

- **In both:** {{editor.project.project_settings_window.title.physics}}, with the gravity and how many steps a second are simulated.
- **2D:** {{editor.project.project_settings_window.label.pixel_art}}, {{editor.project.project_settings_window.label.pixels_per_unit}}, the {{editor.project.project_settings_window.title.sorting_layers}}, and the size and background of the camera in new scenes.
- **3D:** what new scenes start with: {{editor.project.project_settings_window.label.sky}}, {{editor.project.project_settings_window.label.sun}}, {{editor.project.project_settings_window.label.ambient_light}} and {{editor.project.project_settings_window.label.camera}}.

What new scenes and sprites start with does not change the ones you already have. The gravity does count for every scene, from the next time you play.

### The loading screen

Big scenes take a while to be ready. The loading screen is a scene shown meanwhile, so nobody sees a level appear in pieces. New projects come with one, with Bit and a bar.

1. Open the **Loading** scene and change it as you like: another picture, other colours, your logo.
2. To use another scene, choose it in {{editor.project.project_settings_window.label.loading_scene}}. A project that has none gets one with {{editor.project.project_settings_window.button.make_loading_scene}}.
3. In the list below, turn it off for small scenes that do not need it.

A bar, a text or a partly filled image shows how much is loaded when its entity has the component {{editor.inspectors.ui_inspector.title.loading_progress_behaviour}}. Press play in the loading scene to see it move.

### A scene with its own gravity

1. Choose the title at the top of the scene tree. The scene's own settings open in the inspector.
2. Under {{editor.inspectors.entity_settings.title.physics}}, turn on {{editor.inspectors.entity_settings.label.own_gravity}} or {{editor.inspectors.entity_settings.label.own_steps}}.
3. Set the values, and save the scene.

## Picture quality

{{editor.settings_window.section.engine_quality}} sets shadows, resolution, vegetation, reflections and clouds. Pick the tab first:

| Tab | What it changes |
| --- | --- |
| {{editor.engine_quality_window.mode.preview_tab_label}} | Only your view in the editor. Good for a slow computer |
| {{editor.engine_quality_window.mode.scene_tab_label}} | The open scene, also in the game |
| {{editor.engine_quality_window.mode.profile_tab_label}} | Levels such as Low, Medium and High, that go with the game |

A dash means the setting is left as the scene has it. In {{editor.engine_quality_window.mode.profile_tab_label}} you also choose the level the game starts with on a computer and on a phone.

## Good to know

- If the scene is slow, try {{editor.engine_quality_window.mode.preview_tab_label}} first: lower the {{editor.engine_quality_window.group.resolution}}, then the {{editor.engine_quality_window.group.shadows}}.
- {{editor.engine_quality_window.footer.copy_preview_to_scene_button_label}} takes what you tried in the preview into the scene itself.
