# Packages: use your files in other projects

A package is a set of files from a project: scripts, materials, pictures, prefabs, or all of them together. It goes to your library, and you can add it to any of your projects. Only you see your library.

## Make a package

1. In the [Asset Explorer](asset-explorer.md), open the menu of a folder and choose {{editor.asset_explorer.assets_explorer.menu.create_package}} You can also select several files.
2. Give it a name and a description.
3. Look at the list of files.
4. Choose {{editor.packages.package_dialog.button.create}}.

The editor finds what your files need in other folders. A prefab, for example, brings its model, its textures and its scripts. Keep that option ticked, or the package may not work in other projects.

## Add it to a project

1. Open the project, and choose {{editor.asset_explorer.assets_explorer.button.packages}} in the bar of the Asset Explorer.
2. Choose {{editor.packages.package_card.button.add}} on the package.

The files go to a folder with the name of the package, inside **Packages**. Its scripts go to **Scripts/Packages**. The editor compiles them, and you can use them at once. No file of your project is replaced.

Scripts work in **Packages** too, so you can keep them beside the other files of the package. Your scripts can import them, and you can open and change them like your own.

## Change a package

A package does not change when you change the project it came from. To save the changes, make the package again with the same name: it becomes its next version.

Projects that have the package keep the version they have. In each one, open the library and choose {{editor.packages.package_card.button.update}} when you want the new version.

## Good to know

- An update replaces the files of the package in that project, and the changes you made to them there are lost. Files you moved or renamed are updated where they are now.
- A game takes only what it uses of a package: the scripts that a scene, a prefab or another script needs, and their files.
- If your project and a package have a behaviour of the same name, yours is used.
- The settings of the project, its quality profiles and **main.ts** never go in a package: each project has its own.
- If you delete a package from the library, the projects that have it keep their files. You cannot undo it.
