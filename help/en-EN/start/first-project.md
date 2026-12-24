# Create a project

A project holds everything one game is made of: its scenes, models, pictures, sounds and scripts. You make one from the projects page, which is the first thing you see after you log in.

![The window for a new project, with a name, a kind of game and the examples to start from](new-project.webp)

## Make a new project

1. On the projects page, choose {{app.home.projects_page.button.new_project}}.
2. Give it a {{app.home.project_dialogs.new_project_dialog.label.name}}. The description is optional.
3. Under {{app.home.project_dialogs.new_project_dialog.label.kind_of_game}}, pick 2D or 3D. New scenes, the view and the physics follow this choice, and you can change it later.
4. Under {{app.home.project_dialogs.new_project_dialog.label.start_from}}, pick a template, or the empty one. Double-click a template to create the project at once.
5. Choose {{app.home.project_dialogs.new_project_dialog.button.create_project}}.

With {{app.home.project_dialogs.new_project_dialog.label.open_in_editor}} ticked, the new project opens in the editor. Otherwise you stay on the projects page.

## Find a project again

The projects you used last are at the top, under {{app.home.projects_page.header.continue}}. You can search by name, sort the list, and switch between tiles and a list.

The menu on each project has the actions for the whole of it:

| Option | What it does |
| --- | --- |
| {{app.home.projects_page.menu.open_in_editor}} | Opens the scene you had open last |
| {{app.home.projects_page.menu.project_page}} | Shows the project's scenes and details |
| {{app.home.projects_page.menu.duplicate}} | Makes a copy of the project |
| {{app.home.projects_page.menu.export}} | Downloads the project, to keep it or to move it to another place |
| {{app.home.projects_page.menu.build}} | Makes a game that anyone can play. See [Play and export](play-and-build.md) |
| {{app.home.projects_page.menu.archive}} | Hides the project from the list. Nothing is deleted |
| {{app.home.projects_page.menu.delete}} | Deletes the project |

To bring back a project you exported, choose {{app.home.projects_page.title.import}}, or drop its `.zip` file on the page.

## The project's page

Choose a project's name to see its page. From here you can:

- open any of its scenes, or make one with {{app.home.project_page.button.new_scene}};
- choose the scene the game starts with: open the scene's menu and pick {{app.home.project_page.menu.set_as_start_scene}};
- rename the project, by double-clicking its name, and write its description;
- change its [settings](../workspace/settings.md) with {{app.home.project_page.button.settings}}, without opening the editor.

## Good to know

- Exporting a project and building a game are different things. The first gives you a copy to work on, the second a game to play.
- A scene you move to the trash is not lost. You find it in the trash of the [Asset Explorer](../content/asset-explorer.md).
