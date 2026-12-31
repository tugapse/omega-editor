# Changelog

## 0.40.0 (2026-12-31)

### Added

- **Gizmos of scripts can be clicked**: a click on what a script draws in `onDrawGizmos` selects its entity, such as a point of a path that has no mesh. Lines are easy to hit, and what is behind something is not picked. What is drawn only for the selection (`onDrawGizmosSelected`) lets the click through.

### Fixed

- A click on something that lies close over a terrain, such as a road or a lawn, selected the terrain when seen from far away.

## 0.39.0 (2026-12-30)

### Added

- **HDR colours in shader graphs**: a colour property, constant or global has a mode, **Default** or **HDR**. In HDR it has an **Intensity** too, in the graph and in the material, to glow with bloom.
- **Nodes from a wire**: drop a wire on empty canvas to open the list with the nodes that take it, and the chosen one comes linked. An input's wire can be dragged too, to make what feeds it.
- **Smaller scenes with terrains**: what is painted on a terrain is saved without its repeats, 5.6 MB as 0.7 MB in a large painted world. Scenes saved before open as they did; save one to make it smaller.
- **Depth of the ground**: near the camera, cobbles and stones of a terrain stand out and hide each other. Each layer has its **Depth**, in metres. Layers of saved terrains stay flat until they are given one.
- **Own light of materials**: a colour and how strong it is, for flames and lit windows that are seen in the dark.
- **Realistic rocks and stones in the Prop Creator**: fifteen kinds with a picture each. Rocks: boulder, granite, mossy, slab, sandstone, basalt, cliff, canyon wall and spire. Stones: pebbles, gravel, river stones, chips, flat stones and fieldstone. They are made in **metres**, from a pebble to a cliff 14 m wide that stands on the wall of a gorge, with their cracks, layers, lichen, moss and earth where the shape has them, in the colour and in the relief. Terrains draw them at that size, seated on the ground, and they collide by their shape. Rocks saved before open in metres, with a similar shape; the moss is now drawn on the rock, and no longer takes images of its own.
- **Paint one kind on a terrain**: a brush for trees, grass, stones or rocks puts down the mix, or only the kind that is chosen, such as an oak or a clover. A kind can also be left out of the mix, to grow only where it is painted.
- **New grounds for terrains**: the built-in textures are drawn blade by blade and stone by stone, with relief, and there are two more, **Forest floor** and **Cobbles**. Steep ground keeps its relief.
- **Gizmos of scripts**: a script draws helpers in the Scene view, such as a range or a path, with `onDrawGizmos` (always) and `onDrawGizmosSelected` (while its entity, or one it is inside of, is selected). A button in the viewport's toolbar hides them. The game does not take their code.
- A mesh's **Drawing** settings have four more: whether it shows its colour (off, it only hides what is behind it), its order among transparent ones, and its depth offset, which keeps faces in the same place from flickering.
- Interfaces that stand in the world are picked with a click in the Scene view, and assets can be dropped on them.
- **Realistic trees on terrains from the start**: turning on a terrain's trees makes a broadleaf, a conifer, a birch, an oak, a pine and a bush in `Props/Trees`, to change as any other, in place of the two simple trees of the engine. Terrains that have those keep them; a button swaps them.
- **Prefabs of terrain details**: a tree or a stone of the Prop Creator becomes a prefab, with a button there or from its menu in the Asset Explorer, to use away from terrains. It has its levels of detail, wind and collision, and each copy can have another of its variants.
- Trees stay full with distance: their simpler meshes keep more leaves, some of them on edge, and their crowns are lighter. The Prop Creator's preview has the light of a scene. Save a tree again for its new meshes.
- Saving a prop changes the ones already in the open scene, on terrains and in prefabs, without opening it again.
- **Grass that covers its ground**: thin blades in tufts that overlap, in the colour of the ground they grow from, with **Short grass** between them and tones and heights that change over the field. Far away it has fewer and wider blades, and it no longer ends in a line. The grass texture of terrains is made of blades too. Grass saved before keeps its shape: add one of the kinds again for the new one.
- **Realistic grass in the Prop Creator**: nine kinds with a picture each (meadow, tall meadow, lawn, dry, rushes, moss, autumn, clover and flowers), and the few settings that make most grasses: its height in centimetres, the blades, the colours, and ears of seeds, flowers or clover leaves on the stems. The rest is under **Advanced**. The preview shows a bit of field. Terrains draw it as their own grass: at its height, in the colour of its ground at the foot, with fewer and wider blades far away. Grass saved before opens with its shape, 45 cm tall, and changes on terrains when it is saved again.
- A kind of grass can grow on **layers of its own**, such as a low lawn (a new kind) on one and a meadow on another.
- **Grid on terrains**, as a guide: a line each metre, with the metres written, in place of the textures, to lay out a scene to scale. A button beside the Scene view changes between the two, and a scene's first terrain starts with the grid. The game always shows the textures.
- The Prop Creator's preview is **outdoors**: a clear day, a ground with a grid of metres, the shadow of what you make, a person beside it for the scale, and trees and grass in the wind. Two buttons hide the person and stop the wind.
- **Simple settings for trees** in the Prop Creator: the species with a picture each, and the few settings that make most trees. The rest is under **Advanced**. Choosing another species by mistake no longer loses your tree: a button brings it back.
- **Realistic trees** in the Prop Creator:
  - A **Crown** gives the tree its outline: round, oval, dome, cone, column or umbrella, with its width, where it starts and how uneven it is. The branches grow to its edge and end in leaves.
  - The trunk can part into several **leaders**, and branches can grow flat, as a fir's.
  - **Sprays**, a new kind of leaves: twigs full of leaves that bend and hang, each with its own shade.
  - **Species** to start from: broadleaf, oak, maple, birch, willow, acacia, conifer, pine, cypress, palm, bush and a dead tree. Each has its own bark, of seven kinds: plates, ridges, scales, smooth, paper, rings and bare wood.
  - Each tree has its **height** in metres, on terrains and as a prefab: a bush is no longer as tall as an oak. Trees saved before stay 9 m tall.
  - **Fronds**, a palm's leaves, and branches that hang as a willow's.
  - Bark and leaves have relief that takes the light.
  - Trees saved before keep their shape.
  - New trees, and those started from another, change to simpler meshes from 12 m on, which is much lighter in a wood.

### Fixed

- The box of a selected object follows its mesh when that changes, as when its prop is saved again.
- **Bark of generated trees**: it was stretched once round and once up every branch, whatever its size. It now keeps its proportions and repeats up the branches, thin ones take fewer turns of it, and the generated bark joins itself without a seam. The Prop Creator has two settings for it: how many times it goes round the trunk, and its height. Trees saved before change when they are saved again.
- The selection box appears around a model that is still loading, as after undoing a deletion.
- The collision of a tree's trunk counted its low branches and leaves as trunk: players were stopped far from it. Save the tree again to correct it.

### Changed

- Unsaved changes, and deleting a script or a controller, are asked about in a box of the editor, and no longer in one of the browser. A window in a browser window of its own asks there.
- A click outside a dialog no longer closes it, so what was typed is not lost: close it with its button.
- The **Prop Creator** opens in a window: it can be docked, minimized or taken out of the page, several props can be open at once, and the scene stays in view. While a prop is saved, a box in the middle says so, then that it is saved, or why it could not be. The preview turns with the right button too, without the browser's menu, and the settings beside it can be made wider or narrower.
- Needs omega-game-engine 10: each renderer has its own mesh on the GPU, texts and interfaces have none, and the depth settings are spelt right (`depthMode`, `enableDepthTest`, `writeToDepthBuffer`). Scenes, prefabs and animations saved before open as they were; scripts that use the old names have to be changed.

## 0.38.0 (2026-12-29)

### Added

- Scripts work in `Packages/` too, wherever they are inside: they open in the code editor, compile with the project's, and can import and be imported. A project that had them before compiles them when it is opened.

### Changed

- A game takes only the scripts it uses of its packages: those of a behaviour in its scenes and prefabs, and those another script imports or names. If the project and a package have a behaviour of the same name, the project's is used.

## 0.37.0 (2026-12-28)

### Added

- **Shader graph panes can be resized**, like the workspace's: the side panel and the preview's height, and the form in the window of a node written in GLSL. Sizes are remembered; a double click on a bar puts back the first one.
- **Vertex output** in shader graphs: position, offset, normal and tangent of the mesh's vertices, in the object's space or the world's, with normals that follow the moved surface. Shadows move with it. **Vertex to pixel** works a value out per vertex.
- **New shader graph nodes**: Blend colours and Texture with colour; hue, saturation, contrast, posterize, dither and HSV; compare, branch, and, or, not; more maths (modulo, roots, rounding, logarithm, arc functions, distance, DDX, DDY, fwidth); Transform between spaces and Refract; polar coordinates, twirl, flipbook and parallax; triplanar, texture level, texture size and 360° panorama; normals blended or made from a height; 3D noise, layered noise and 3D cells; checkerboard, circle, rectangle and polygon; vertex colour, second uv, object space, tangents, vertex and instance index; Vector 4, global vectors 2 and 4, and Reroute.
- Shader graph properties shown as a slider or a switch in the material.
- **Cubemaps**: New ▸ Cubemap in the Asset Explorer makes a `.cubemap` file, opened in its own window: the cube unfolded, each side with its name and the axis of the world it is towards (front −Z, right +X, back +Z, left −X, top +Y, bottom −Y), beside the cube seen from inside. The sky's picture takes one, and shader graphs have **Cubemap property** and **Sample cubemap**, which reads by direction or a single named side.
- The node list is searched by other words too ("tint", "voronoi", "cubemap") and by what each node does.
- The inspector remembers, for each entity, which behaviours are open and which are closed (and the transform). They all start closed: only the entity's own panel is open.
- Arrows in a behaviour's title move it up or down; it can be undone.
- The code editor offers `@entity`, `@entity(Behaviour)` and `@prefab` after `@`, with the other decorators.
- The code editor suggests names a script has not imported yet, from the engine and the project's other scripts, and writes the import of the one chosen.
- A page of the guide for the decorators of script fields: what each one does, and a script that uses them all.

### Fixed

- The outputs of six shader graph nodes (object position and normal, bitangent, second uv, vertex and instance index) showed a key instead of their name.
- <kbd>Ctrl</kbd>+<kbd>S</kbd> in a script's window saves the script only, not the scene behind it too.
- The code editor's quick fix menu no longer cuts its longest line.
- Choosing a decorator in a script whose engine import takes several lines no longer writes in the middle of it.
- The inspector shows a material's new properties as soon as its shader graph is saved, without choosing the material again.

### Changed

- Needs omega-game-engine 9.13 (vertex stage, `CompiledShaderGraph.inputs`, cubemap files) and omega-api 1.17 (the `cubemap` file type).

## 0.36.0 (2026-12-28)

### Added

- **GLB models** (binary glTF): imported as prefabs on upload, dropped on the Scene view, and chosen in the mesh slot, the animator's clips and the prop creator, like FBX.

### Changed

- omega-game-engine 9.12.1.

## 0.35.0 (2026-12-28)

### Added

- **Loading screens**: a scene of the project, shown while another gets ready (its files, shaders, terrain and plants), in Play and in exported games. Project settings ▸ Loading screen chooses it, makes a ready-made one, and turns it off for the scenes that do not need it. New projects come with one. A script loads without it with `Scenes.load(name, { loadingScreen: false })`.
- The component **Loading progress**: the bar, text or image beside it shows how much is loaded.

### Fixed

- Scenes with shadows run faster in Firefox, which waited for the graphics card in every frame (omega-game-engine 9.12.0).

## 0.34.1 (2026-12-28)

### Fixed

- Opening a scene, and starting an exported game, held up the page for half a minute or more in Firefox. Objects that are drawn alike now share their shader programs (omega-game-engine 9.10.2). Games exported before have to be exported again.

## 0.34.0 (2026-12-27)

### Added

- **Visual scripts**: behaviours made of nodes, in a window of their own (Asset Explorer ▸ New visual script). More than a hundred nodes: events, flow, variables, maths, text, lists, entities, the scene, physics, sound, particles, animation, materials, input and the interface. A visual script is a component like any other, and its public variables show in the Inspector, with headers, tips, ranges and the rest.
- The TypeScript of a visual script can be read beside its nodes, or kept as an ordinary script (**Convert to TS**). Other scripts can use its class.
- Settings ▸ Visual Scripting: writes the TypeScript of the visual scripts in `Build/vscript-debug/`, to follow it in the browser's tools.

### Changed

- Project templates may have up to 20 MB (`check-templates`).
- README: what is new since the last review, the other Omega repositories, and JarvisAI, which makes the knowledge map and helps with the guide.

## 0.33.0 (2026-12-27)

### Added

- **Post-processing**: contact shadows, depth of field, automatic exposure, glow, colours, colour tables (from an image; the inspector saves a neutral one to start from), dark corners, colour fringes and film grain over the picture, in Entity ▸ Effects. One volume for the whole scene, or one for a place, that counts while the camera is inside its box. Its inspector has a switch for each effect and six ready-made looks.
- **Particles**, in Entity ▸ Particles: smoke, fire, sparks, an explosion, dust, rain, snow, sparkles, and in 3D debris and coins. Each particle is an image or a **3D model** with its own material, light and shadow. The inspector sets how they are born, move and change; numbers can be fixed, by chance or along a curve. The selected effect plays in the Scene view, with a bar to pause it, start it again or look at a moment, and changes nothing in the scene.
- Particles can be lit by the scene, fade softly into what they touch, face where they go, show the pictures of a sheet, curl with a turning wind and be several 3D models by chance. Drag the squares of a shape's outline in the Scene view to change it.
- Particles can bounce, on a level floor or on the scene's colliders, leave a **trail**, and make **other particles** when they are born, end or hit something. New effect: **Fireworks**. Debris now bounces on the ground.
- Engine Quality: how many particles are made, and whether they are soft.
- Scene inspector: **Picture**, with smooth edges (FXAA or MSAA), how bright colours are kept, exposure, saturation and contrast. New 3D scenes start with smooth edges.
- Camera inspector: **Post-processing**, to leave a camera without the effects.
- Scene view: a button shows the scene with or without its effects.
- Engine Quality: smooth edges, and how much of the post-processing is drawn.
- **Undo and redo for everything done to an entity**: moving, turning and scaling with the gizmos, and any value changed in the Inspector (components, materials, lights, cameras, the scene's own settings), adding to creating, deleting and renaming. Also taking a behaviour out. A drag or a number typed is one step, and Ctrl+Z works with the focus still in the Inspector.
- The project page has a **Play** button: it opens the main scene and plays it, with only the game on the screen. Stop brings the editor's panels back.
- Terrains are part of the same undo: strokes, layers, plants, caves, chunks added or deleted, a heightmap in place of the ground, and generated relief, in the order they were made and also with a terrain tool in hand.

### Fixed

- Choosing a ready-made look of a post-process volume counts as a change of the scene.

### Changed

- The project page's Build is in its "…" menu only.
- The menus that add entities and behaviours find names without their accents: "agua" finds "Água".
- Engine Quality: up to 10 spot lights with a shadow, in place of 4.

## 0.32.0 (2026-12-26)

### Added

- Sky inspector: **Edge softness** of flat clouds, from crisp to dissolved into the sky. With engine 9.9.0, which also removes the straight seams across cloudy skies in some browsers.

### Changed

- Animation panel: playing a clip leaves the time to the scene, also with many bones and keys. The browser moves the cursor apart from the page; the values and the frame's number follow ten times a second.
- Animator controller window: it no longer has the whole editor checked several times a second while it is open.

## 0.31.0 (2026-12-26)

### Added

- **Input** page in Settings (Window ▸ Input): the game's actions (jump, move, look), in maps for each moment of the game, and the keys, mouse, buttons and sticks that do them. A key or a button is chosen by pressing it. It shows the connected controllers and what they are doing, pairs Joy-Cons and Pro Controllers, and sets the keyboard's player, how Joy-Cons are held and the sticks' dead zone. Scripts read the actions with `Input`; exported games have them too.
- Scene view: a selected character shows its bones, without the Pose mode, and a bone (selected or under the mouse) is painted on the mesh: from blue (a little) to red (all of it) for what follows it, and purple for what it carries through the bones below it. The bone button in the viewport's toolbar turns it off.

### Changed

- Engine 9.8.0, with the `Input` actions and controllers (Joy-Con and Pro Controller too).

### Fixed

- Scene view: the engine that a project's scripts bring is the one that hears the keys and the mouse, and the one before it lets them go.
- Animation panel: a bone turned by hand no longer goes back to the character's first pose half a second later, when the clip is saved. That pose was also recorded over the key.

## 0.30.0 (2026-12-25)

### Changed

- Asset Explorer: shader graphs, subgraphs and shader nodes are together under **Shader**, in the New menu and in the context menu, which had only the graph.

### Added

- Packages: a folder (or some files) of the Asset Explorer becomes a package in your library, with what it needs from other folders (models, textures, scripts), and can be added to any of your projects. Making it again with the same name gives its next version, and each project is updated when you want. Needs API 1.11.1.

### Fixed

- "Project updated externally" no longer shows for a long change the editor itself made.

## 0.29.3 (2026-12-24)

### Added

- The editor guide is on the web too, in English and Portuguese: https://tugapse.github.io/omega-editor/guide/

## 0.29.2 (2026-12-24)

### Added

- Help ▸ **Engine Guide**: how to write scripts with the engine, with examples, in a window of the editor. It is read from the web, so it is always the newest.

## 0.29.1 (2026-12-24)

### Changed

- The editor no longer starts a .NET runtime when it opens, left from an experiment, and its 36 MB are out of the build.
- The physics' WebAssembly is a file of its own, in the editor and in exported games, instead of text inside a script: 1.9 MB less.
- `npm run compress` makes the `.gz` files a small server can send as they are.

## 0.29.0 (2026-12-24)

### Added

- **Editor guide**: 32 pages, four of them examples with code to copy, about using the editor, with pictures and a search, in English and Portuguese. **F1** opens it on the page about what is under the pointer; windows have a **?** button for theirs; it is also in the Help menu and on the home page. It can be docked beside the scene, or moved to its own window.

### Changed

- Help ▸ **Engine Documentation** opens in a window of the editor, which can be docked or moved to its own window, instead of a new tab. It has a guide with examples now.
- Engine 9.7.1: loading another scene no longer turns the one on screen black meanwhile.

### Fixed

- **Ctrl+P** plays and pauses the scene, and **Ctrl+O** stops it, as the buttons said. They work in the game too, and the Game menu and the shortcuts window show them.
- The **Arctic Light** theme was in the list but did nothing.
- Selected code is a faint shade of the theme's colour, no longer bright red in most themes. The code editor is light in a light theme, and changes with the theme while it is open.

## 0.28.0 (2026-12-24)

### Added

- Animation panel (bottom panel → Animation): clips with keys for any property of an entity and of what is under it. Record turns what you change with the gizmos or the inspector into keys; the dope sheet moves, copies and eases them, with an undo of its own. Clips are `.anim` files played by the entity's Animator. The clip shown never goes into the saved scene.
- An Animator's clip list takes `.anim` files; ▶ opens them in the Animation panel.
- **Posing characters** in the Animation panel, for models with bones: **Pose** draws the skeleton over the model and records what is done to it. Click a joint and turn it; with **Pull**, dragging a hand or a foot bends the limb. **Key the pose** puts a key on every bone, and a pose can be copied, pasted, pasted with left and right swapped, or put back as the model's file has it.
- **Edit a copy of…**: makes an animation file from a clip of the model, with only the keys that matter. The model is not changed.
- The timeline has a line with all the keys, to move, copy or delete a whole pose at once.
- **Docking**: the editor's windows (scripts, shader graphs, the mixer, the Asset Explorer…) can be docked in the workspace: beside the scene, in its place, or as tabs with the scene tree, the inspector and the bottom panel. Drag a window onto a guide, or use its dock button; drag a tab out to float it again. Each kind of window opens where it was last docked, and the panels keep their sizes.
- **Windows of their own**: a window can leave the page for a browser window, for another screen. In Chrome and Edge the first has no address bar; its title bar minimizes it to a strip, or maximizes it as an ordinary window. It goes on working with the scene, and closing it brings it back to the editor.
- The whole code editor can be opened in a window of its own too (Window menu, or the button on its page), and its file list can be resized.
- **Project settings** show what the kind of game needs. Both: gravity and the physics' steps, which were fixed; a scene can have its own in its settings (the title of the scene tree). 2D: pixel art for new sprites, and the size and background of new scenes' camera, besides the pixels per unit and sorting layers. 3D: whether new scenes start with a sky, a sun, an ambient light and a camera.
- A project's settings and sound can be changed from the home page too (**Settings** on the project's page, or its menu), without opening it.

### Changed

- The code editor button goes to the code editor's page (`/code/…`). The scene waits as it was, unsaved changes included, and loads the scripts once, when you go back, instead of at each save. Scripts opened from the Asset Explorer still open in a window, where each save reloads the scene.
- The Help menu is about the engine: its documentation, its knowledge graph (instead of the editor's) and its version. The keyboard shortcuts are now in Edit, and the editor's version at the bottom of its Settings.
- Engine Quality, Project Sound and Project settings are pages of the Settings window, with the editor's own, instead of windows apart. The Window menu opens each one.
- The scene takes no work while something covers it (a maximized window, a window docked in its place, the Prop Creator), and is drawn only a few times a second behind a window in use. A game that plays goes on.
- "Close all windows" asks before closing windows with unsaved changes.

### Fixed

- The notices that settings, sounds, quality profiles or animation clips could not be saved never showed; now they do. Project settings that could not be read are no longer written over with the defaults.

## 0.27.0 (2026-12-23)

### Added

- Reference slots in the inspector for script fields marked `@entity` or `@prefab` (engine 9.5): drop an entity from the scene tree or a prefab from the Asset Explorer, or click to search the scene's entities or the project's prefabs (with their parents or folders; Enter takes the first match). `@entity(Behaviour)` offers only entities with that behaviour. A reference to an entity that is not in the scene is shown as missing.

### Changed

- New behaviour scripts extend the engine's `ScriptBehaviour` (engine 9.5): they start with `onStart`, `update` and `onStop`, and no saving code (public fields are saved by themselves).
- A script field that holds an entity is shown as a reference slot instead of its id, and empty reference fields are shown too.

## 0.26.2 (2026-12-22)

### Fixed

- Opening a project with many scripts on shared hosting really works now: the editor starts at most 12 requests to the API a second (the host refuses more than 20 new database connections a second), and sends a GET again, waiting a little longer each time, when the API answers that it is busy (503).

## 0.26.1 (2026-12-22)

### Fixed

- Opening a project with many scripts (such as one made from the Mini RPG template) no longer fails with server errors: the editor now sends at most 6 requests to the API at once and queues the rest.

## 0.26.0 (2026-12-22)

### Added

- "Casts 2D shadows" on sprites, tilemaps and sprite shapes: with a 2D light's "Casts shadows" on, lit pictures behind them fall in shadow. The light's switch now says what casts shadows in 2D and in 3D.

### Fixed

- Clicking in a 2D scene picks what is drawn on top (by sorting layer and order in layer), not the first thing in the scene: a big tilemap no longer takes every click meant for the sprites on it, and a sprite's clear margin lets the click through.

## 0.25.0 (2026-12-22)

### Added

- Animator controller: the Animator inspector creates one from the clips (a state per clip, Idle first when there is one) and opens it in a window: parameters (number, switch, trigger) on the left, a graph of states and transitions in the middle (drag a state to move it, its dot onto another to add a transition, Delete removes the selection; "any state" transitions too), and the selected state (clip, speed, loop, first state) or transition (blend, exit time, conditions, order) on the right. While the game runs it lights the current state and shows, and lets you change, the parameters' values.
- 2D or 3D projects: "New project" asks which kind of game it is and lists the templates for it. The choice is saved in `Settings/Project.project` (with the sorting layers and pixels per unit), travels with the build, and shapes the editor: 2D scenes have an orthographic camera with a plain background and no sky, the Scene view looks straight at the XY plane, the create menu offers 2D entities and physics runs in 2D (Rapier 2D). "Project settings" changes them later.
- Sprites, sprite animations, tilemaps (painted in the Scene view, with solid tiles that collide) and sorting layers.
- Sprite shapes: a shape through points, filled with one image and edged with another, straight or smooth, open or closed, solid if wanted. Its points are edited in the Scene view (drag to move, click a side to add, Shift+click to remove, Ctrl+click to add at the end) or in the inspector, with undo.
- 2D point and spot lights, and a "Lit" switch on sprites, tilemaps and sprite shapes: lit ones take the scene's lights in the XY plane.
- The image preview in the Asset Explorer zooms: it opens as large as fits (small pixel art grows by whole sizes and stays sharp), the wheel zooms around the pointer, dragging moves it, double-click switches between fit and actual size, with buttons and the keys + − 0 1.

- Inspector attributes for scripts: `@header`, `@space`, `@label`, `@tooltip`, `@description`, `@hidden`, `@readOnly`, `@range`, `@min`, `@max`, `@unit`, `@enumOf` and `@order` on a script's fields shape its inspector (sections, sliders, units, tooltips, read-only rows) without writing an inspector; the code editor completes them after `@` and adds the import. The engine's renderers and materials use them too.
- Meshes like textures: a Mesh Renderer has a mesh slot (pick a mesh of any model file, or drop a model on it), and OBJ files are imported as models that can be placed in the scene.
- The Animator's clips: a list with a name for each clip, where it comes from, a button to take it out and a ▶ to play it in the Scene view; drop model files (or animation-only files) on it, or pick them, to add their clips. The clip chosen to play first plays at once.

### Changed

- A project made from a template keeps the template's own project settings.

### Fixed

- Playing an animation in the editor (▶, "Play in editor") no longer turns on its entity's "Update in editor", which ran the entity's game scripts while editing.
- A model imported again keeps its prefab's ids, so the scene's linked instances keep their changes (before, they lost them when the scene opened).
- The generic inspector no longer shows the Name and Render Layer every behaviour gets from its base classes (Render Layer stays on renderers).

## 0.24.0 (2026-12-21)

### Added

- Vertex offset on the shader graph output: it moves each vertex by a distance in the world (wind, waves, flags). The nodes that feed it run per vertex, and those that only work per pixel (scene, lighting) are refused there. The preview shows the moved mesh.
- Global value nodes (number, vector 3, colour): a value a script sets once for every graph that reads it, with `ShaderGlobals.set('name', value)`; the graph uses the node's default until then.
- Lighting nodes for lit shader graphs (toon and custom lighting): "Lighting" (the light that reaches the pixel, the ambient light and how bright it is), "Shadow" (the main light's) and "Point lights". Linking the output's new "Lit color" replaces the engine's lighting with the graph's. In an unlit graph they are an error; a user node that calls the same functions is lit only too.
- Shader graph nodes for what is behind a transparent object: "Scene color" (bend its UV for glass, water or heat haze), "Scene depth" and "Depth fade" (soft edges, foam where a surface meets the ground). The renderer inspector warns when such a graph is not on the Transparent render layer.
- Shader nodes of your own: "New → Shader node" makes a `.shadernode` file with a name, a description, inputs and outputs, and a GLSL body. Its window tries it as you type (a preview of an output, the GLSL errors on their lines) and saving compiles again the graphs that use it. The project's nodes are in "Add node" under "Project nodes".
- Scene nodes in shader graphs: Camera (position, distance, forward), Object (position, scale, a random number per object), Screen position, Main light (direction, colour, how much the surface faces it) and Ambient light. They work in lit and unlit graphs; the preview has its own sun and sky.
- Every shader graph node has a description: shown under its name when it is selected, and as a tip in "Add node".
- Shader graph nodes for water and glass: Cosine, Exp, Floor, Sign, Negate, Reflect, Cross, Rotate 2D, Random, Slope noise (value and its slopes), Cells (Voronoi: distance and cell id), Front face, Scene reflection (the scene on the screen mirrored), Environment (the sky and probes, blurred), Fog and Highlight (the sun's glint). The output can leave its fog to the graph ("Fog: off").
- Subgraphs: "New → Shader subgraph" makes a `.shadernode` made of a graph, with Subgraph input and output nodes (named and typed); it is edited in the graph window, compiled into the graphs that use it, and may use other subgraphs.
- Preview node (Utility): shows the value that goes into it on a sphere, cube or plane under its ports, passes it on unchanged, and folds away from its title. One WebGL context draws every node preview.
- "Vertex reach" on the shader graph output: how far a vertex offset moves the vertices, so the object is not culled while still in view.
- Water volume inspector (`WaterVolumeBehaviour`): waves, colours, the view from under the water and the name of the global its level is given as.

### Fixed

- Graphs that use the project's shader nodes keep them when the project is duplicated, exported or made into a template: their types are now `user.asset://<id>`, which the server rewrites (older `user.<id>` types are read too); a node that cannot be found is reported.
- Shader graph canvas: a link being drawn no longer stays on screen when another gesture starts before its button is released.

## 0.23.0 (2026-12-21)

### Added

- Shader graphs: "New → Shader graph" in the assets makes a `.shadergraph` file, and opening it shows the graph editor. Nodes come from a palette (right click or Space): inputs, properties, constants, math, vectors, textures, fresnel, noise, tiling and panning, with one surface output, lit or unlit. The palette always opens whole inside the graph. Links are checked as they are drawn, problems show on their nodes, and a ball, cube or plane previews the graph as it changes. Undo, redo, copy, paste and duplicate.
- Saving a graph (Ctrl+S) also compiles it into a `.shader.json` beside it: that file is what the game gets. Objects that use the graph are drawn again with it at once.
- Materials as files (`.mat`), shared by the objects drawn with them: a change shows on all of them. "New → Material" in the assets, "New material from this graph" on a shader graph, or "Save as material" above an object's material in the inspector. Drop a material on an object in the viewport to draw it with it (undoable). Saving the scene saves the material files changed in the inspector; "Save" above the material saves its file at once.
- "Make instance" above a shared material gives the object its own copy (a graph's material keeps its graph): its colour, alpha and values change on it alone. Undoable.
- A renderer's material shows in the inspector at the renderer, above its shader, not inside it.
- A Gradient node in shader graphs: up to 8 colours (each with its place and alpha) blended smoothly or in steps, edited under a bar that shows the result.
- Shader graph canvas: drag a box on the background with the left button to select the nodes it touches (Shift or Ctrl adds them to the selection). The right button now moves the view; a right click without moving opens a menu: add a node, group the selection, duplicate, delete, and on a group rename or ungroup.
- Groups in shader graphs (Ctrl+G or the menu): a named frame around some nodes that follows them; drag its title to move them all, double click it to rename. Saved in the `.shadergraph`, copied and pasted with their nodes.
- A shader graph's icon in the assets is the graph drawn on a ball, taken when it is saved (and made once for a graph that has none, as in a new project from a template).
- The files the editor writes for the engine beside its own (a shader graph's `.shader.json`, a prop's `.prop.bin`, a relief's `.relief.bin`) are no longer shown in the assets. They go with their file when it is moved to the trash, restored, deleted, renamed or moved, and what uses them counts as using it.
- New project: the empty project on top, then an "Examples" section ("Start from a ready-made project…") with every example project.
- Drop a shader graph on an object in the viewport to draw its mesh with the graph (undoable). Its material in the inspector shows the graph, a button to edit it and the values of the graph's properties, each of which can go back to the graph's default.

### Changed

- Cameras, lights, the scene, mesh renderers with the engine's materials, Rotation, Flying camera and Animator have inspectors of their own: named settings with units and explanations, and only the ones that count. Behaviours and materials of a project keep the general inspector.
- Every behaviour's inspector but physics has the same header, to turn it on or off and to remove it.

### Fixed

- Drop-down lists (the inspector's render layer, cull face, depth mode…) opened below the window near its bottom: they now open against their button, above it when there is no room below.
- Choosing a colour in the sky's and the day cycle's inspectors no longer changes its alpha.
- A texture filter with smaller copies was also set for seeing it up close, which WebGL does not take.

## 0.22.0 (2026-12-19)

### Added

- New scenes have a sky with an atmosphere: its colours come from the sun's height, through air like the Earth's.
- The sky has its own inspector: one click for a clear, cloudy, stormy, sunset or night sky; colours from an atmosphere, chosen by hand or from a picture; and how its sun, moon, clouds and stars look.
- The day cycle has its own inspector: the time, the ways of the sun and the moon, their light and the shadows. It shows only what counts in the scene's kind of sky.
- The clouds shade the terrain, the water and the objects under them: "Shadow on the scene" in the sky's inspector sets how dark.
- Clouds can have a volume, with height and relief: "Volume" and "Height" in the sky's inspector. New scenes have it set for when clouds are turned on. The quality window chooses flat, with a volume or finer.
- Rays of the sun between clouds, trees and hills: "Rays" in the sky's inspector.
- A picture of the whole sky, an `.hdr` or an image twice as wide as high, as the scene's sky, with its turn and exposure.

### Fixed

- Sliders could not be dragged, only clicked, while a colour field was in the inspector, as with lights.

## 0.21.0 (2026-12-19)

### Added

- The versions of the editor and of the engine, at the top of the home page and in the Help menu.
- New water mirrors the scene's sky: its colours and clouds, as they change with the time of day. It also mirrors what stands around it. In the water's inspector, "Mirrors" switches between the sky and the scene, the sky alone, and one colour; water made before keeps its colour.
- Entity → Lights → Reflection probe: photographs the scene around it, and materials and water inside its box reflect that. Its inspector says when it photographs (when the scene loads, every so many frames, or when a script asks), and its box shows in the Scene view while it is selected.
- Materials have Reflection and Metallic.
- Under water: with the camera below the surface everything takes the water's colour with the distance and sways, with light from the waves on the bottom and sun rays. Its settings are in the water's inspector, "Under water".
- New scenes have a sky, which gives the light from all around with its own colours, in place of the ambient light.
- Engine Quality: what is reflected (the sky, the probes, the scene in water), in the scene, the preview and the profiles.

## 0.20.0 (2026-12-19)

### Added

- Water: Entity → Water adds a sheet of water with waves, a colour that changes with the depth, and foam at the shore and around what stands in it. Its inspector has the waves, colours, foam and light; its size is the entity's scale.
- UI view, between Scene and Game: the game's interface on the screen of your choice (the canvas's own size, Full HD, wide, tablet, phone). Elements are selected, moved and resized there, stick to their parent's and neighbours' sides and middles (Ctrl: not), and go with the arrows; moves can be undone.
- Entity → Interface adds canvases, panels, text, images, buttons, toggles, sliders, progress bars, text fields, layouts and scroll lists, on a canvas made when there is none. Their inspectors have the anchors to click on and every setting.
- Entity → 3D text adds text that stands in the world, with the fonts of the project, outline and shadow.
- Asset Explorer: fonts show their letters.

## 0.19.0 (2026-12-18)

### Added

- Help → Knowledge Viewer: the editor's code as an interactive 3D graph, in a window over the scene.
- Windows can be minimized: they go to a strip at the bottom of the editor, which has room of its own, and keep what they were doing. A click brings one back.
- Top bar: a button for each panel (Scene Tree, bottom panel, Inspector) shows or hides it.
- Terrain trees: round light (each tree lit as a ball, from the centre of its crown), flat trees far away, and a draw distance.
- Engine Stats: what the last frame drew (draw calls and triangles) by kind: ground, plants, grass, rocks, objects, shadows.
- Quality profiles: Engine Quality → Profiles keeps the project's own levels (Low, Medium, High, Ultra to begin with) in a `.quality` file, with the one the game starts with on computers and on phones. Play uses them, the build puts them in the exported game, and scripts change them with `QualityProfiles.use(name)`.

### Changed

- Uses omega-game-engine 8.0.0: terrains with trees draw in about half the GPU time and a quarter of the CPU time, far trees and rocks are flat pictures of themselves, and the sun's shadows fade out at their edge.
- The viewport's tools (move, rotate, scale, axes, steps, 2D; screen shape, sound and stats in the Game view) are in a bar at its side, and the top bar is grouped: menus, Scene | Game with the playback, then the panels and preferences.

### Fixed

- Login: the loading overlay stayed over the projects page after signing in, until a reload.
- Picking in the viewport: a terrain's trees, grass and rocks no longer leave a stray invisible mesh at its origin that caught clicks.
- Windows: the maximize button's tooltip said "Close window"; it now says what the button does.

## 0.18.0 (2026-12-18)

### Changed

- Uses omega-game-engine 7.1.0: lit materials keep their maps and shine, renderers keep their layer, shadows, blending and depth settings when saved, and fog is measured per pixel.

### Added

- MCP & API Tokens: OAuth 2.1 + PKCE consent screen (`/oauth/authorize` with `returnUrl` sign-in redirect), a new **MCP & API Tokens** section in Settings to copy the MCP endpoint URL and create/revoke tokens, and lightweight conditional `/revision` polling (`ETag`/`304`) that refreshes assets and automatically recompiles `Build/scripts.js` on external script updates.

- New scripts register themselves: a script has a `static metadata` (name, type, folder and description), and every script with one is registered through the `Game` of `main.ts`, in the editor and in an exported game. There is no need to import it in `main.ts` or to write `addDependency` any more. Scripts registered by hand keep working.
- A script created in the Asset Explorer is compiled as soon as it is named, and its behaviour is then in "Add behaviour". Scripts that are uploaded, trashed or restored are compiled too. While the scene plays, the new scripts load on Stop.
- Asset Explorer: "Script settings" in a script's menu edits its metadata, and adds it to scripts that have none.
- New project: templates are shown as starting points and examples.
- A project whose scripts were never compiled, such as one made from an example, compiles them when it opens.
- New scripts start with a `NumberRange` field, which the inspector shows as a slider with its limits, and save their fields with the scene.

- Asset Explorer: opening a script (double-click or Enter) shows it in a window over the scene, with only its code and Save (Ctrl+S), which checks the types and compiles. The code editor with every script still opens from the top bar and from "Script settings".

### Fixed

- Inspector: moving the slider of a behaviour's own `NumberRange` field turned the field into a plain number, and the slider and its limits were lost.
- Asset Explorer: renaming a new script after opening it in the code editor no longer replaces its code with the template.
- Code editor: the script tree scrolls when it is longer than the window, and its folders close and open with a click.
- Code editor: `flatMap`, `Object.fromEntries`, `at` and the rest of modern JavaScript were marked as errors: the type checker ran as ES5.

## 0.17.0 (2026-12-17)

### Added

- Relief recipes: a layer's "Whole terrain" shape can be limited to a range of heights (from, to and a fade), measured on the ground the layers below made. For example, rough rock only on the peaks, or dunes only on the low ground.
- Rigid Body inspector: freeze the position and the rotation in X, Y and Z, also while the scene plays.
- Hold Ctrl while dragging a gizmo to go in steps: entities move on a grid, and turn and scale in steps. The grid's size and the other steps are set with the magnet button of the viewport's toolbar.

### Changed

- New entities go in front of the camera, from the Scene Tree, the Entity menu or the Asset Explorer, and stand on what the view looks at: on top of the terrain when there is one. They used to go to the centre of the scene.
- Scene Tree: a right click on its empty part opens the list of entities to add, and an entity's menu has "Add behaviour", for all the selected ones. Adding a behaviour can be undone.
- The code's loose functions are classes: services where they touch the page, files or the API, domain classes where they share data, and static ones where they only calculate. Nothing changes for who uses the editor, and saved files are the same.
- `src/editor` is organised by area: `core`, `shell`, `scene`, `viewport`, `terrain`, `props`, `assets`, `audio`, `inspectors`, `quality` and `shared`. Files are named after their class.
- Needs omega-game-engine 7.0.0, whose functions are now static methods of classes. Project scripts that call the engine's old functions need the new names (the table is in the engine's changelog).

### Fixed

- Shift+Space no longer hides the panels while a game that has the focus is playing: the game's scripts use those keys.
- The mouse wheel zooms to what is under the mouse, and each turn goes a part of the way there, so it feels the same near and far. It works without clicking the viewport first, and in the 2D view too. It used to go a fixed number of metres.
- Panning the viewport is smooth: what was grabbed stays under the mouse, at any distance and frame rate. It used to build up speed, ignore slow movements and slide on after the mouse stopped.
- Gizmos answer to what is dragged on the screen, not to the camera's distance:
  - Moving keeps the entity under the mouse, at any distance and whatever the entity's scale. In local space, the scale used to change how far it went: a small entity hardly moved and a big one shot away.
  - Scaling: half the viewport's height doubles the size outwards and halves it inwards. Turning: half the viewport's height along the ring is half a turn.
  - A slow drag starts too, and the first pixels are no longer lost. Turning works around the right axis for entities that are turned already or are inside one that is.

## 0.16.1 (2026-12-17)

### Changed

- README: the address of the site, and a shorter self-hosting section.

## 0.16.0 (2026-12-17)

### Added

- **Main menu**: File, Edit, Entity, View, Game, Window and Help, in place of Edit and View.
  - File saves, makes new files, opens another scene, uploads, builds the game and leaves the editor. Edit acts on the selected entities. Entity adds what the Scene Tree's add menu does, and acts on the selection. View has the viewport's modes and the panels, ticked when on.
  - Help ▸ Keyboard Shortcuts lists the shortcuts.
- The Edit menu's shortcuts (undo, redo, cut, copy, paste, duplicate, rename, delete) work with the focus on the viewport too, not only in the Scene Tree.

### Changed

- Menus open with a press instead of under the pointer. With one open, the pointer changes to the next; press, drag and release picks in one go. Arrows, Enter, Escape and the first letter work in every menu, the context menus included, and F10 opens the bar.
- Leaving the editor from the menu or the back button asks first when the scene has changes that are not saved. So does building the game.

### Fixed

- A new scene made at the project's root goes to `Scenes` in every language; in Portuguese it made a `Cenas` folder.

## 0.15.0 (2026-12-15)

Needs `omega-game-engine` 6.12.0.

### Added

- **Build game**: a button on the project page makes a zip with the game and its player, ready for any web server or itch.io. Export (.zip) stays, as the copy of the project to import again.
  - Choose the scenes, the one it starts in, the version and the background. The choices are kept in `Build/settings.json`.
  - Only the files the game uses go in, followed from the scenes, prefabs, materials and scripts. "Always include" adds those a script finds another way; the result lists what was left out and what is missing.
  - The scripts are compiled for the build, smaller, and a compile error stops it with the file and line.
- **Omega Player** (`player/`): runs an exported game without the editor or the API. Physics loads only when a scene needs it.
- **3D sound**: entities play audio files where they are, and the main camera hears them, or an audio listener when the scene has one.
  - Drop a sound on the viewport or the scene tree, or add a Sound emitter. The viewport shows how far it reaches.
  - The inspector has the sounds, volume, pitch, category, distances with their curve, a direction, and the filters: low-pass, high-pass, band-pass, echo, reverb, distortion, ready-made presets and those your scripts add.
  - Listen to a file in the assets panel, or in the inspector with its filters.
  - **Project Sound** (View > Windows) sets the volumes the game starts with and how many sounds play at once. Filters can be saved as presets of the project.
  - A button silences the game in Play. Exported games ask for a click when the browser holds the sound back.
- **Changing scenes**: scripts call `Scenes.load('Level 2')`, in the exported game and in Play. Stop goes back to the scene being edited.

### Changed

- The editor's back button goes to the project's page instead of the projects list.
- Saving a scene while the game plays is refused, with a message: it stored the running state over the scene.

### Fixed

- Code editor: compile errors are marked in the script they come from.

## 0.14.0 (2026-12-15)

Needs `omega-game-engine` 6.11.0 and, for the new asset types, omega-api 1.3.0.

### Added

- **Terrain details**: trees, grass, stones and rocks made in the editor and grown on terrains.
  - Terrain Detail Editor: a recipe (`.prop`) with a live preview (orbit, variants, levels of detail), baked on save into the `.prop.bin` the game reads. Created from the Asset Explorer's New ▸ Terrain details.
  - Generators for rocks and long outcrops (with moss), grass tufts, and trees as a stack of trunk, branch and leaf functions with curves; or FBX/COLLADA models as variants, with an atlas and simplified levels.
  - Foliage settings for the generated leaves (shape, arrangement, presets), and project images (albedo and normal map) for each part.
  - Terrain Inspector: each plants section takes a library of built-in looks and project details, with their own layers, heights, slope, weight and size.
- **Relief layers**: relief recipes (`.relief`) made of layers, each with a blend, a strength and shapes (whole, band, blob, path, painted) edited in the viewport; a river valley example is included.
- Terrain generator: a painted mask limits Generate and the erosion to an area.
- TIFF files: an upload stores them as PNG (8 bits per channel), and a terrain heightmap reads them with up to 32 bits. The decoder loads only when a TIFF is used.

### Changed

- Generate and Erode run across frames with progress and Cancel, so big terrains no longer freeze the page.
- Colour fields open the editor's own picker.
- Audio uploaded at the project root goes to `Audio/` in every language.

### Fixed

- Asset Explorer: dropping a folder from the computer uploads its files and keeps the hierarchy (it failed before). Hidden, system and empty files inside it are left out, and the dialog says how many.
- Code editor: imports between scripts no longer show "Cannot find module".

## 0.13.0 (2026-12-13)

### Added

- Scene tree: context menu with registrable options; Cut, Copy and Paste (Ctrl+X / Ctrl+C / Ctrl+V), Duplicate (Ctrl+D, placed right below the original) and Delete, with toast feedback; multi-select, keyboard navigation, search, rename, undo, visibility and a prefab menu.
- Viewport: 2D/3D toggle for the editor camera.
- Omega Editor icon (favicon, apple touch icon, home logo), with its variants kept in `branding/`.
- API docs: a Knowledge Viewer banner at the top of the docs index and a "🧠 Knowledge Viewer" toolbar link, re-added on every `npm run build-docs` by `scripts/docs-postbuild.mjs`, which also removes stale viewer bundles.

### Changed

- Theme and language pickers are icon dropdowns.
- The floating Inspector joins the windows' stacking order.
- Inspectors share one control look; the Transform Inspector shows one row per vector with coloured axis fields.
- Terrain Inspector: collapsible Trees, Grass, Stones, Outcrops, Caves and Chunks sections; disabled plant panels are locked.
- Regenerated API docs and project knowledge, with an updated Knowledge Viewer.

### Fixed

- The loading screen no longer stays up after a failed or stuck scene load.
- Ctrl+S in the viewport no longer reaches the engine (the S moved the camera).
- Back from the code editor returns to the scene with fresh scripts.
- Open dropdown menus no longer slip behind the workspace resizer.
- Entity Inspector: the prefab status and its buttons stack on two lines.
- Scene tree tracks children by id and the add menu is translated.
- Texts that had been added to generated i18n files moved into the catalogs.

## 0.12.0 (2026-12-12)

### Added

- Sound Mixer: DAW-style pattern editing, pattern presets (including a set of essential presets) and melodic demo songs, with more game demo songs.
- Terrain layers take custom Albedo and Normal textures.

### Changed

- `omega-game-engine` 6.10.1.
- `TerrainInspector` is split into layered shared and internal components; the split Terrain Inspector and Sound Mixer components are localized (English and European Portuguese).
- The add menu focuses its search field when opened, and its popup is portaled so it is no longer clipped.

### Fixed

- Sound Mixer: changing the BPM while playing scales the tempo correctly.
- Sound Mixer: no more Web Audio node leaks, envelope clicks or scheduler lag at start.

## 0.11.0 (2026-12-11)

### Added

- The editor in English and European Portuguese. A Language picker beside the theme picker (home user bar and editor top bar) stores the choice and reloads the page in it; with no choice, the browser's language decides, else English.
- Texts live in catalogs, `locales/<lang>/<source path>.lang`, one per source file, kept with `ai localize` (profile in `.agents/locale.json`). `scripts/locales.mjs` builds the English into the app (`src/i18n/built-in.ts`) and each other language into `assets/locales/<lang>.json`; it runs before `start`, `build` and `test`, and both outputs are in git, so a plain `ng build` has them.

### Changed

- Labels of quality presets, asset types, ground kinds, primitives and terrain presets are read when shown (getters), after the texts are loaded.

## 0.10.2 (2026-12-08)

### Changed

- With an empty `apiUrl` the editor calls the API at `<base href>api`, so a build for a sub-path (`--base-href /omega/`) needs no other change. At the root it is `/api`, as before.
- README and comments point to the open-source API, [`tugapse/omega-api`](https://github.com/tugapse/omega-api), with a Self-hosting section (one server for the API and the editor, at the root or under a sub-path). `scripts/dev.sh` looks for the API in `../omega-api` (`OMEGA_API_DIR` to change it).
- API docs (TypeDoc) regenerated.

## 0.10.1 (2026-12-08)

### Fixed

- The editor works when served under a sub-path (for example `/omega/`, with `--base-href /omega/`): the .NET runtime, Monaco, esbuild, the engine and its typings, and links between editor pages are resolved against the page's base address instead of the server's root.
- Windows (Settings and the others) open on plain HTTP hosts other than localhost, such as a server on the local network: ids no longer need `crypto.randomUUID()`, which browsers only offer on HTTPS.

### Changed

- Static assets moved from `src/assets` to `assets` at the project root.

## 0.10.0 (2026-12-01)

### Added

- **Game view screen shapes:** Free, 16:9, 16:10, 4:3, 1:1 and 9:16 (portrait), with black bars around. The choice is remembered. A stats button shows FPS and frame times.
- **Camera preview:** with a camera selected in the Scene view, a small picture of what it sees appears in the bottom-right corner (in the Game view's shape). The camera draws into a render texture only for that frame, so nothing about it is saved.

### Changed

- The viewport's toolbar (Scene | Game, move/rotate/scale, space, screen shape, stats) moved into the editor's top bar, so the viewport uses the full height. Play stays centred. The top bar's fullscreen button shows its state, and the viewport's own fullscreen button is gone (Shift+Space still works).
- The move, rotate and scale gizmos keep the same size on screen (about 90 px) whatever the distance or the entity's scale, so far entities can be grabbed and moved.

### Fixed

- The terrain inspector remembers which biomes were open, and the chunk biome brush, when it is closed and opened again.
- Light and camera icons, collider outlines and terrain tool drawings no longer stay on screen over the code editor.

## 0.9.0 (2026-12-01)

### Added

- **Light and camera icons in the Scene view.** Each light (directional, point, spot, ambient, tinted with its colour) and camera has an icon at its position. Clicking an icon selects it, ahead of the meshes behind. The selected one shows its reach: a camera's frustum, a directional light's rays, a spot light's cone, a point light's range. Inactive ones are faded, and icons are hidden in the Game view.
- **Game view.** The viewport has Scene | Game tabs. Game shows what the scene's main camera sees, without gizmos, grid, picking or terrain tools. Play switches to Game, and Stop goes back to the tab that was open before.
  - The main camera is the one marked "Main Camera" in its inspector (one per scene), else the first active camera that draws to the screen. It needs engine 6.10.0 (`Camera.isMain`, `Camera.findMain`).
  - A scene without a camera shows "This scene has no camera" with **Add Camera**. The new camera is placed where the editor camera is and marked as main.
  - The camera inspector no longer shows the aspect ratio, which follows the view.
- **Projects hub (Home), redone.**
  - `/home` lists your projects as tiles (or a list) with search (`/` focuses it), sort (last opened, name, created; remembered), and a **Continue** strip with the last scenes you opened (the editor reports each scene it opens). Click a project for its page, double-click or **Open** to go straight to the editor where you left off.
  - Right-click or `⋯` on a project: Open in editor, Project page, Code editor, Rename (inline, F2), Delete… (type the project's name to confirm; it removes every file for good).
  - **New project** dialog: name (checked against your projects), optional description, template cards, "Open in the editor"; Enter creates, Esc closes. A new account sees the templates as its first screen.
  - `/home/:project`: the project's page (the URL keeps it on reload and Back) with the name and description edited in place, **Open in editor**, **Code editor**, details, and a danger zone. **Scenes** as cards, last opened first: open, new (named in place, never overwrites another), rename (F2), duplicate, move to the trash (Del, restorable in the Asset Explorer).
  - Cards show scenes and size, **Files missing** when the project's folder is gone from the server, and "Opened…" from the server (any browser). **Archive** / Unarchive hides projects from the list (an **Archived** filter shows them). **Set as start scene** on a scene (badge); "Open in editor" goes to the last scene opened, else the start scene, else the newest. The project page shows files, size and when it was last opened. Needs the API's projects hub release.
  - **Thumbnails**: saving a scene or a prefab takes a picture of the view (without gizmos or the grid) for the project and scene cards and the Asset Explorer tiles. The project's picture is its start scene's, else the last opened one's. Templates show a preview in the New project dialog.
  - **Duplicate** a project (menus; "<name> copy"), **Export (.zip)** it, and **Import** a zip (button, or drop it on the projects page): copies keep their folders, thumbnails, settings and start scene, with their own asset ids.
  - Loading placeholders, a "Try again" screen when the server cannot be reached (it used to stay on the loading overlay), a "not available" page for unknown projects, and toasts for every action.
- **Asset Explorer, redone.** It docks in the bottom panel as an **Assets** tab next to the Console (View → Asset Explorer), and pops out into a window and back.
  - Folder tree (folders only, the project's name at the root), breadcrumb, Up (Backspace), search over the whole project (Ctrl+F), tiles with **image thumbnails** or a sortable **list** (name, type, size, modified).
  - One rule per gesture: click selects (Ctrl/Shift for several), double-click or Enter opens: folders, **scenes** (in the editor, after a warning about unsaved changes), **scripts** (in the code editor, on that file), **models** (placed in the scene), **images** (preview).
  - Right-click on a file: Open, Show in folder, Rename (F2), Duplicate (Ctrl+D), Download, Copy reference (`asset://id`), Where is it used?, Move to trash (Del). On empty space and on folders: New folder / scene / script, Upload here, Refresh.
  - **Inline rename** that keeps the extension; name checks before saving; a clash keeps you editing.
  - **New** menu: empty folders, scenes (in Scenes at the root) and behaviour scripts (always under Scripts/; renaming a new script renames its class).
  - **Drag and drop**: files onto folders (tiles, tree, breadcrumb) to move them, files from the desktop to upload, models onto the viewport.
  - **Upload dialog**: files go to the folder you are in (at the root, optionally sorted into Textures/Models/Audio… by type), the type comes from the extension, a name in use asks Keep both / Replace / Skip (also for all), progress per file, failures listed and retried while the rest goes through.
  - **Trash**: deleting moves files to the trash (with a warning listing the scenes that still use them); restore or delete for good, empty the trash.
  - Details bar: type, size, date, path and how many files use the selection; files missing on the server are marked.
- **Prefabs from models.** Uploading an FBX/DAE creates `<name>.prefab` next to it (option in the upload dialog, remembered). The import report lists meshes, materials, animations and **texture files that were not found** (pick a project image for each), with the import settings **Scale** and **Collider** (none, box, convex hull) and **Re-import** (the prefab keeps its id, so scenes stay linked).
  - Right-click a model: **Import as prefab… (settings)**; empty space: **Create prefabs for 3D models** (those without one).
  - Place a prefab by double-click, by dropping it on the viewport, or on the scene tree (inside or next to an entity; on empty space at the top). Double-clicking a model places its prefab (made first if needed).
  - Drag an entity from the scene tree onto the Asset Explorer to **save it as a prefab** (the entity is linked to it).
  - Entities placed from a prefab show a badge in the scene tree; the Inspector shows **Prefab: name** with **Show** (in the Asset Explorer) and **Unlink**.
  - Placing models no longer copies their vertices into the scene (engine `meshUri`), so scenes stay small.
- **Prefab mode.** Double-click a prefab (or right-click → Open prefab) to edit it alone, in a neutral scene with a light (not part of the prefab). A banner shows which prefab is open, with **Save** (also Ctrl+S) and **Back to scene** (the last scene opened in the project).
- **Linked prefab instances.** Prefabs placed in a scene stay linked: when a prefab changes (prefab mode, re-import, Apply to prefab), scenes that use it update their copies when they open, keeping what each copy changed (values, added or removed entities and behaviours). The changes are stored with the scene when it is saved.
  - Inspector, on any entity of a linked copy: **Linked · N changes** (where the copy sits does not count), **Revert** (back to the prefab, keeping where it is), **Apply to prefab** (writes the copy's changes into the prefab and updates the other copies in the scene), **Unlink**, and **Select root** from a child.
- **The editor's camera remembers each scene's view.** Saving a scene stores where the camera is (`editorView` in the scene file, ignored by the engine), and leaving a scene or prefab remembers it in the browser even without saving; reopening it puts the camera back there (the newer of the two). A scene opened for the first time is framed: the camera looks at what it draws from the front and above (over a terrain, at the ground in its middle; big worlds from about 150 m), instead of starting at the origin.
- Terrain inspector, biomes: a **bar** (the biomes from the noise's low to high regions, with their fades) and a **biome map** (flat colours over the chunks) right under the sliders, so Region size, Biome fade and Chunk fade show as you drag them. Clearer names and explanations ("Biome fade", "Chunk fade"; which settings only move the biomes and which change the relief); Chunk fade is disabled, with a note, while no chunk has a biome of its own.
- Terrain inspector: at the biome limit (4), "+ Biome" stays visible, disabled, with a note on how to use new layers in the existing biomes (it used to vanish).
- Terrain inspector: a layer's settings are laid out in aligned columns (name, field, unit), with height and slope ranges side by side.
- Terrain inspector: the **biome list folds** (a "Biomes" header; folded, one line of coloured names, a click opens that biome) and **each biome folds** to its name and a summary ("0–35% · trees 35% · grass 100%"). A new biome opens unfolded.
- **Viewport only**: a button at the right of the viewport's toolbar (and Shift+Space) hides the panels so the viewport fills the editor, and brings them back.
- **Double-click in the viewport**: on a terrain, the camera slides (without turning) until the spot clicked is in the middle of the view, keeping about its distance (8–80 m); on an entity, it frames it like F. Not while a terrain tool uses the mouse.
- **Focus (F)**: with an entity selected, F (or a double-click on it in the scene tree) slides the camera, without turning it, until the entity's origin is in the middle of the view, as far as its size needs.
- Dropping a prefab or model on the viewport puts it where the mouse points: on the surface of the entity or terrain under it, else on the ground in front of the camera.
- Clicking part of a prefab copy in the viewport selects the copy's root first; clicking again picks the part.
- The editor shows an error with "Back to the project" when a scene cannot be opened (missing file, invalid JSON) instead of loading forever.

### Fixed

- A terrain's trees, grass, pebbles, outcrops and erosion were listed again as plain behaviours under the terrain's inspector (and offered in Add behaviour); they are handled only in the terrain's inspector now.
- Dropping an asset could land on the inside of the sky box instead of the terrain behind it: the sky is ignored when finding what the mouse points at.
- Clicking in the viewport selected the terrain instead of what was in front of it: the picking pass now uses its own depth test, and entity ids are no longer limited to 255 objects (scenes with terrains have many more).
- Floating the Inspector collapsed the whole editor layout.
- Uploads ignored the folder you were in (they went to `/<Type>/name`).
- Renaming a folder or deleting it failed silently; renaming a file could drop its extension.
- The bottom of the side panels and the footer were hidden under the window edge (the workspace was 100vh tall below the top bar).

### Removed

- The unused "create" menu of the old explorer (it made `.mat`/`.tex`/`.ent` files the engine does not read) and the empty `AssetsManager`.

### Needs

- omega-api-php 1.1.0: asset trash, folders, usages, conflict modes, the `prefab` type, project stats, thumbnails, duplicate and zip export/import.
- omega-game-engine ^6.10.0: prefabs (`modelToPrefab`, `instantiatePrefab`, `prefabFromEntity`, `MeshRendererBehaviour.meshUri`), the 24-bit picker and `Camera.isMain`.

## 0.8.0 (2026-11-30)

### Added

- **Height noise & biomes** in the terrain generator: a large noise (region size, height, offset) is added to the relief, and up to four biomes read it to pick the layers their rules may place and how thick trees and grass grow. The preview is tinted by biome. A chunk can be given a biome of its own (Chunks tab brush), which fades into its neighbours.
- Plants tab: 🪨 **Stones** (small stones near the camera, on stony layers) and ⛰️ **Rock outcrops** (big crags in the terrain's own rock and earth textures, near the camera). Both have the plant brush (Draw, Erase, Restore, Auto-fill, Clear painted); new outcrops grow only where painted.
- Sculpt tab: **Erosion rules** (water drops and earth sliding, limited by slope, height, layers and biomes), run with **Erode now**, after **Generate**, or on new chunks.
- Engine Stats: a **Scene** section (entities, meshes, triangles, instances, lights, terrain chunks), counted once a second.
- The first terrain of a scene is centred on the world's origin.

### Changed

- The **Generate** button stays visible (sticky) while the generator's fields scroll.
- Needs omega-game-engine ^6.9.0 (biomes, four plant channels, stones, outcrops and erosion behaviours, and the fix for terrains vanishing after a quality switch or a new cave).

### Fixed

- The inspector no longer lists a behaviour's runtime state (the fields it does not save, such as tiles, meshes and renderers). Opening the panel of a terrain's outcrops, stones or grass drew hundreds of thousands of elements and dropped the frame rate to a few frames a second.

## 0.7.0 (2026-11-29)

### Added

- Terrain generator presets (Default, Hills, Mountains, Island, Plains, Canyons, Dunes) and more fields in groups: Size, Features (detail, roughness, ridges), Easing (the height curve) and Shape (twist, island), with a shaded preview from above. **Generate** can be undone, and the relief is saved with the terrain, so new chunks carry it on.
- The terrain inspector remembers its tab, brush and generator settings per terrain when it is closed and opened again.
- Plants tab: **Draw**, **Erase** and **Restore** brushes for trees and for grass, with undo and **Clear painted**. New trees and grass grow only where they are painted; **Auto-fill** grows them over the whole terrain by its layers, as before.
- Ctrl + mouse wheel in the viewport resizes the terrain brush.
- **Terrain** in the scene tree's "+" menu opens a **New terrain** popup: chunk size (32 to 512 m), detail (32 to 256 cells), and width × height in chunks (up to 16 a side, 128 in all), with a grid to pick them and a summary of the size. It remembers the last answer.
- **Terrain from Heightmap** opens a popup after the file is picked: the image with the chunks it gets drawn over it, the width, the heights of black and white, smoothing, and **Another file…**.
- Chunks tab: the free cells around the terrain are drawn in the viewport; click one to add a chunk there. Pointing at a "+" in the inspector's grid shows it in the viewport too.

### Changed

- Needs omega-game-engine ^6.8.1 (painted plants, `autoFill`, the saved relief).
- The terrain and physics inspectors and the asset explorer are in English.

## 0.6.0 (2026-11-29)

### Changed

- Angular 22 (from 20, through 21) and TypeScript 6. The `ng update` migrations keep every existing component's change detection as it was (`ChangeDetectionStrategy.Eager`, now that OnPush is the default) and the HttpClient on XHR. `tsconfig.json` drops the deprecated `baseUrl`; `src/*` imports resolve through `paths`.
- CI builds with Node 26 (LTS), with `actions/checkout` and `actions/setup-node` v7.

## 0.5.0 (2026-11-29)

### Added

- `npm run dev` (`scripts/dev.sh`): runs the editor and omega-api-php locally (API in docker, then `ng serve`); `prod` serves a production build on :8080, `stop` stops the API.
- The Inspector can float as a window again: the button next to its close button (or View → Panels → Inspector as Window) switches between the right panel and a window you move by its header and resize from the corner. The choice is remembered.
- The scene tree's "+" menu has **Terrain** (one flat block with its TerrainBehaviour) and **Terrain from Heightmap**: pick a greyscale image or a 16-bit .r16 file and the terrain gets the blocks to fit it (128 or 256 cells per block, about a pixel per vertex, at most 64 blocks).
- Terrain inspector → Mapa de alturas: choose an image, set the width and the heights of black and white, then **Criar terreno** (new blocks sized to the image) or **Aplicar aos blocos atuais** (stretched over the blocks there are, as before). 8-bit images are smoothed so their steps don't show as terraces.
- Several terrains side by side: a new terrain goes against the ones in the scene (east of the one reaching furthest east, edges in line) instead of over them. Dragged with the gizmo, a terrain snaps to the other terrains' edges (hold Alt to move it freely), and once dropped against one its ground is bent within 32 m of the edge to meet the neighbour's heights (one undo step).
- A Settings window (Edit → Settings…), with sections for the editor's settings, applied as they change and remembered in the browser. The first is Viewport Camera: field of view, near and far planes, move speed and Shift boost, look sensitivity, wheel speed, smoothing, and which mouse buttons look and pan (with Reset).
- An Engine Quality window (View → Windows → Engine Quality, or Settings → Engine Quality…) to set the engine's level of detail by eye:
  - a stats strip (FPS, Frame, GPU, idle) and a graph of the last 10 s of frame times, so each change shows within a second;
  - presets Low, Medium, High, Ultra and Auto (the one suggested for this machine), and four groups: Resolution, Shadows, Terrain, Vegetation, each field with what it costs (GPU, CPU, memory) and a dot where it differs from the preset;
  - **Editor preview**: overrides on top of the scene (multipliers for numbers, replacements for choices; "—" is as the scene), for the editor's view only and remembered in this browser. It replaces Settings → Viewport Quality, whose values carry over;
  - **Scene (game)**: the scene's own settings, saved with it; the terrain values apply to every terrain in the scene (shown "mixed" when they differ). **Copy preview to scene** takes the preview into the scene; **Reset** goes back to the scene's values when it was opened.
- Engine Stats shows **Editor** (the editor's own work each frame) and **GPU** (timer queries, where the browser has them), so a high idle can be told apart from a GPU that cannot keep up.

### Changed

- Needs omega-game-engine ^6.6.0 (`EngineQuality`, quality presets with Ultra, the scene's terrain detail distance).
- The gizmo reads its picking pixel without waiting for the GPU (a pixel buffer and a fence), so moving the mouse over the viewport no longer stalls each frame on a heavy scene. Plan and findings: `plans/viewport-performance.md`.
- Clicking in the viewport picks once, when the button goes down (taken from the event, so a quick click between two slow frames counts), and reads the pixel without waiting for the GPU. It used to draw the picking pass and stall on it in every frame while the button was held.
- The engine's mouse and key listeners run outside Angular's zone, so moving the mouse over the viewport no longer runs change detection for the whole app on every event. The canvas runs it at most every 50 ms while there is input over the viewport, and for 400 ms after, so selections and drags still show.
- README: local setup and architecture now describe omega-api-php and in-browser compilation (no code service), plus a Deploy section (pipelines and how to trigger them).

### Fixed

- The entity inspector made a new inspector for each behaviour instead of reusing one by position, so selecting another terrain no longer keeps the last one's tool, tab and form.
- Engine Stats (FPS and update, render and frame times) can be opened again: View → Windows → Engine Stats toggles it, and whether it is open is remembered.
- Clicking a terrain in the viewport selects it: the picking pass drew every mesh with 16-bit indices and the mesh data's count, so terrain chunks (32-bit, drawn per level of detail) were left out, as were large meshes.
- View → Panels: the right panel and the footer follow their own setting (both followed the left panel's), and the choice is saved.

## 0.4.0 (2026-11-29)

Requires omega-game-engine 6.5.0 (for physics). The plan and decisions are in `plans/physics.md`.

### Added (physics)

- Play runs physics (Rapier, loaded on the first Play) for scenes with rigid bodies, colliders or a terrain. Pause pauses it, and Stop resets it with the scene.
- A physics inspector:
  - Collider: shape, size, centre, "Ajustar à malha", friction, bounce, density, mass, sensor and contact events.
  - Rigid body: kind, mass, damping, gravity scale, CCD and sleeping, plus "+ Colisor" when the body has none.
- The selected entity's colliders are drawn as wires in the viewport.
- The "+" menu gets Capsule, Cone, Pin and Vase.

### Removed

- The unused cannon-es physics bridge (`src/engine/phisics`) and the `cannon-es` dependency.

Requires omega-game-engine 6.4.0. The plan and the decisions are in `plans/terrain-6x.md`.

### Added

- Terrain, Esculpir: Rampa (drag from a point to another), Socalcos (Degrau), Carimbo (Monte, Cratera, Planalto, Vulcão; Força × 40 m is the height) and Erosão. The relief generator gets Torção and Ilha.
- Terrain, Blocos: a new chunk carries on the relief, blended into its neighbours ("Continuar o relevo", on by default).
- Terrain, Plantas (new tab):
  - Árvores on or off (the engine's `TerrainVegetationBehaviour` on the terrain's entity), with density, woods, open ground and seed.
  - Relva on or off (`TerrainGrassBehaviour`), with density, reach and patches, plus its kinds: added from the presets, each with a name, colours, height, width and share.
- Terrain, Grutas (new tab): the engine's cave draft.
  - Criar draws a cave node by node (Entrada, Túnel, Câmara, each with a radius and depth) and Aplicar digs it.
  - Clicking a grey node of another cave links them into one. Editar changes a cave already dug.
  - Poço digs a pit with one click, and Tapar fills a cave.
  - The draft and the ramp are drawn over the viewport (`TerrainOverlay`).
- Caves, trees and grass follow their changes while the scene is edited (the editor refreshes them; the scene does not update entities in edit mode).
- User scripts compile in the browser (`plans/browser-compile.md`). omega-code-service is no longer used.
  - Scripts are project assets under `Scripts/`, and a missing `Scripts/main.ts` is created.
  - Ctrl+S or the compile button saves every changed script, then compiles:
    1. Monaco's TypeScript worker checks types and blocks the build on errors.
    2. esbuild-wasm bundles the scripts. It is loaded on the first compile only.
    3. The bundle is saved as the asset `Build/scripts.js`, which the scene editor loads.
  - The engine typings come with the build (`assets/engine/omega-game-engine.d.ts`).
  - The new-behaviour template uses the engine's `EntityBehaviour` API (`initialize`, `update`).

## 0.3.0 (2026-11-24)

### Added

- Terrain editing. A terrain entity (add the `TerrainBehaviour`; it starts with one 128 m chunk) shows its own inspector with four tabs:
  - Esculpir: raise, lower, smooth, flatten and noise with the left button in the viewport (the right button still moves the camera), brush size, strength and hardness, undo and redo, a relief generator, heightmap import (PNG, R16) and export.
  - Pintar: paint a layer or erase the painting, apply the rules (writes them into the painting, to touch up by hand), clear the painting.
  - Camadas: the layers' textures, tiling, relief and height and slope rules, add, remove and reorder layers, blend by height, large-scale variation, triplanar on slopes.
  - Blocos: a grid of the chunks, + to add one beside them, click one to remove it.
- The brush is drawn as a ring on the ground; while a terrain tool is picked, clicks no longer select entities or move gizmos.

### Changed

- Requires omega-game-engine 6.0.0.
- A terrain's chunks are not listed in the scene tree; clicking one in the viewport selects the terrain.

## 0.2.0 (2026-11-21)

### Changed

- Requires omega-game-engine 5.0.0.

### Fixed

- Demo: the sky no longer shows streaked stars or banded clouds on phones (engine skybox in `highp`, noise hashes without `sin()`).
- `SunBehaviour` and `RotateBehaviour` now live in the engine (removed from the editor), so scenes keep them outside the editor too.
- `SunBehaviour` and `RotateBehaviour` are registered again (they were only imported by the demo generator removed in 0.1.0). Scenes using them lost them when loaded, and saving such a scene dropped them for good.
- `SunBehaviour` fades the sun's own shadow (`Light.shadowStrength`) with the time of day, instead of the scene-wide strength the engine no longer has. The day strength defaults to 0.75.
- The "+" menu describes the cube and plane with their real sizes (2×2×2 and 10×10).

### Added

- Demo: "Time passes" checkbox (on by default): the time of day moves on by itself, a day in 2 minutes, and the slider follows it.
- Engine demo: the sky now shows its stars, clouds and moon (the `SunBehaviour` comes from the engine now), and a "Time of day" slider replaces the Sun intensity slider (the behaviour sets the sun's colour). The ring spins with its own `RotateBehaviour`, stopped by "Lights and ring move".
- Engine demo: a Performance section with a quality preset (Auto picks Low on phones: half resolution with dynamic resolution, 1024² shadow atlas, 4-tap shadows, no point-light shadows), live render scale and shadow-cache counters, `?quality=low|medium|high` in the URL. The canvas no longer asks for MSAA (the scene is drawn off-screen, so it only cost). "Lights and ring move" now also stops the ring, so a still stage redraws no shadows.
- Double-clicking an FBX or COLLADA (.dae) file in the Asset Explorer places the model in the open scene: bones as entities, a skinned renderer and an Animator (Mixamo characters and animations), on the ground 4 m in front of the camera. A COLLADA model's textures are found among the project's assets by file name.
- Scene tree branches can be collapsed; branches with more than 10 descendants (a skeleton) start collapsed.

- The texture picker lists a "Cameras" group: the render textures of the scene's cameras (`Camera.targetTexture`, needs the engine's render to texture). The camera's `targetTexture`, `targetWidth` and `targetHeight` show in its inspector.

## 0.1.0 (2026-11-20)

Needs `omega-game-engine` 4.0.0. Until it is published to npm, install the local engine with `npm install --no-save ../omega-engine`.

### Added
- Demo: "Time passes" checkbox (on by default): the time of day moves on by itself, a day in 2 minutes, and the slider follows it.

- **Project templates:** the New Project dialog offers the API's templates (Empty, Sample). The sample scene and its textures now live in the project, not in the editor.
- **Code Editor button** on the project page. **Go to Editor** opens the latest scene, or creates "Main Scene" when the project has none.
- **Scene tree "+" menu:** Empty Object, Cube, Sphere, Plane, Quad, Cylinder and Torus. Cylinder and torus are generated in code.
- **Default lights:** new scenes start with an ambient and a directional light.
- **Texture slots in the material inspector**, like Unity's: pick a project or built-in texture, or drop one from the Asset Explorer. Empty slots show magenta, and slots show file names.
- **Inspector** docked in the right panel.
- **Resource loading** goes through the engine's `Resources` with an `EditorResourceLoader` that downloads `asset://<id>` with the user's token.

### Changed

- **Project scripts** are fetched with `Authorization: Bearer` and imported from a blob URL; the token is no longer in the URL. A project without compiled scripts is not an error.
- **API models** use the C# API's camelCase field names. "Last Modified" now shows, and renaming an asset works.
- **Removed:** the `?write-scene` demo generator, the user assets in `src/assets` (images, OBJ files, primitives), the shader copies and default textures (now built into the engine), the unused `OmegaEngineService` and `APISettings`, the `run-dev` script, the `debugger;` statements and the audio diagnostics run on every scene load.

### Fixed

- **Register form:** accepts `_` in usernames and shows the API's validation errors.
- **Scenes:** load with the engine's classes registered, and the parent/child hierarchy is restored.
- **Scene tree drag and drop:** matches nodes by id, not name. Parent and order changes are applied to the scene, and a node can't be dropped under its own descendant.
- **Scene tree updates:** were subscribed twice.
- **Project page:** the active status badge and the disabled Sign Up button are styled.
- **Unit tests:** all 15 specs pass.
