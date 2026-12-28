# The code editor

The code editor has all the scripts of the project, with suggestions as you type and errors marked in place. You can use it full screen, or beside the scene to see your changes at once.

![A script open in the code editor](code-editor.webp)

## Ways to open it

| Way | Good for |
| --- | --- |
| Double-click a script in the Asset Explorer | One script, in a window over the scene |
| {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.code_editor}} | All the scripts, in the whole page |
| {{editor.editor_main_menu.menu.window}} ▸ {{editor.editor_main_menu.menu.code_editor_window}} | A second screen, with the scene still in sight |

The project's page also has a button for it, so you can write code without opening a scene.

## Work with scripts

- The list on the left has every script. Right-click it to make a new file or to delete one.
- Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to save. Scripts are checked and compiled, and the open scene takes the new code.
- A mark on a file says that it has changes to save.

## Help while you write

- Type `this.` to see what a script can use.
- Start to write a name, such as `Anim`. The list also has what the script has not imported yet, from the engine and from your other scripts, with where each one is from. Choose one, and its import is written for you.
- If a name is underlined because its import is missing, put the cursor on it and press <kbd>Ctrl</kbd>+<kbd>.</kbd>, or click the light bulb. Then choose the import from the menu.
- Hold the mouse over a name to read what it is.
- <kbd>F1</kbd>, inside the code, opens the list of everything the code editor can do.
- <kbd>Ctrl</kbd>+<kbd>F</kbd> searches the file.

## Good to know

- Scripts can import other scripts of the project, and the engine. Other packages cannot be used.
- Closing the code editor with changes to save asks you first.
