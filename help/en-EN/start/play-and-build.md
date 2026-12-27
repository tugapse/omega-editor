# Play and export your game

You can play a scene inside the editor at any moment, to try what you just made. When the game is ready for others, you build it: you get a file that you can put on any website.

![The build window, with the list of scenes that go into the game](build.webp)

## Play in the editor

1. Press <kbd>Ctrl</kbd>+<kbd>P</kbd>, or choose the play button at the top of the editor or {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.play}}.
2. The scene runs with its scripts, physics and sound.
3. The two buttons beside it pause the game and stop it. <kbd>Ctrl</kbd>+<kbd>P</kbd> also pauses, and <kbd>Ctrl</kbd>+<kbd>O</kbd> stops.

To play the whole game from the project's page, choose {{app.home.project_page.button.play}}. The main scene opens and plays, with only the game on the screen. When you stop, the editor's panels are back.

When you stop, the scene goes back to how it was before. What you change while it plays is not kept, and you cannot save until you stop.

To play without sound, turn on {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.mute}}.

To see the game on another kind of screen, such as a phone, choose a shape in {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.game_shape}}.

## Build the game

1. Save your scenes. The game is made from the project as it is saved.
2. Choose {{editor.editor_main_menu.menu.game}} ▸ {{editor.editor_main_menu.menu.build_game}}. The project's page has the same action, in its **…** menu.
3. Tick the scenes that go in the game, and mark the one where it {{app.home.project_dialogs.build_dialog.build_options.label.starts_here}}.
4. Check the {{app.home.project_dialogs.build_dialog.build_options.label.version}}, which has three numbers, like 1.0.0.
5. Choose {{app.home.project_dialogs.build_dialog.button.build}}. Your browser downloads a `.zip` file with the game.

| Option | What it does |
| --- | --- |
| {{app.home.project_dialogs.build_dialog.build_options.label.scenes}} | Only the scenes you tick go in the game |
| {{app.home.project_dialogs.build_dialog.build_options.label.version}} | The number that tells one release from another |
| {{app.home.project_dialogs.build_dialog.build_options.label.background}} | The colour behind the scene |
| {{app.home.project_dialogs.build_dialog.build_options.label.always_include}} | Files a script finds in its own way. The others are included when something in the game refers to them |

After the build, the window lists what is worth checking and the files that were left out because nothing refers to them.

## Put it online

- **On your own site:** extract the `.zip` file into a folder of a web server.
- **On itch.io:** upload the `.zip` file as an HTML game.

## Good to know

- The game does not start with a double click on `index.html` on your computer. It has to come from a web server.
- If something is missing in the built game, look at the files left out, and tick the ones you need under the files to always include.
