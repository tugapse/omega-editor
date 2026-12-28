# Omega Editor

<p align="center">
  <a href="readme-assets/image.png" target="_blank">
    <img src="readme-assets/image.png" alt="Omega Editor Day Scene" width="400">
  </a>
  <a href="readme-assets/image1.png" target="_blank">
    <img src="readme-assets/image1.png" alt="Omega Editor Night Scene" width="400">
  </a>
</p>

**Omega Editor** is a web-based 2D/3D game engine and editor built with Angular and WebGL. Try it at https://editor.omegagameengine.com.

This is an ongoing personal project rather than a commercial product. I built it as a practical sandbox to apply and consolidate years of learning in Angular architecture, game systems design, and low-level engine development. It is a work in progress, but it already makes whole games: build scenes in the browser, script them in TypeScript or with nodes, play them in the editor and export them as web games. [Omega Games](https://tugapse.github.io/omega-games/) has some to play, and the same games are example projects in the editor, to take apart.

## 🌌 The Omega Ecosystem

The editor, the API and the engine work together. Locally that is two processes, the editor and the API (`npm run dev` starts both); the engine comes from npm.

| Piece | Repository | Stack | Local port | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Omega Editor** (this repo) | [`tugapse/omega-editor`](https://github.com/tugapse/omega-editor) | Angular 22, Monaco, esbuild-wasm | `4200` | UI, inspectors, scene management, code editor; compiles user scripts in the browser |
| **Omega API** | [`tugapse/omega-api`](https://github.com/tugapse/omega-api) (MIT) | Symfony 7.4, Doctrine (SQLite/MariaDB), JWT | `8080` | Auth, users, projects, assets |
| **Omega Engine** | npm [`omega-game-engine`](https://www.npmjs.com/package/omega-game-engine) | TypeScript, WebGL, Rapier | – | Rendering, ECS and physics core |
| **Omega MCP** (optional) | [`tugapse/omega-mcp`](https://github.com/tugapse/omega-mcp) | PHP 8.5, Symfony 7.4 | `8081` | Lets AI assistants that speak MCP read and change projects |
| **Omega Games** | [`tugapse/omega-games`](https://github.com/tugapse/omega-games) | Built with the editor | – | The example games, exported and [ready to play](https://tugapse.github.io/omega-games/) |

### How the pieces talk

```
Browser ──► Omega Editor   (one origin: <base>/ = editor build, <base>/api = the API)
               │  HTTP + JWT (Authorization: Bearer …)
               ▼
            Omega API  ── SQLite, or MySQL/MariaDB
               │
               ▼
     storage root: {OMEGA_PROJECTS_STORAGE_ROOT}/{userId}/projects/{projectId}/
                      ├── Scripts/   user TypeScript (main.ts, behaviours…)
                      └── Build/     scripts.js, compiled in the browser
```

* The editor **only ever talks to the API**, on its own origin under `/api` (or `<base>/api` when it is served under a sub-path, see Self-hosting below).
* Scripts are ordinary project assets. The editor type-checks them with Monaco, turns visual scripts into TypeScript, bundles it all with esbuild-wasm and saves the result as the asset `Build/scripts.js`.

## ✨ Key Features

* **Entity-Component-System (ECS) and live inspection:** granular control over entities through a modular behaviour system. The editor lets you inspect and change entities, their components and raw engine code in real time.
* **WebGL2 rendering:** a forward pipeline with HDR and tone mapping, lit and unlit materials, ambient/directional/point/spot lights with real-time shadows, skies with clouds and a day cycle, water, and reflections of the sky, of rooms and of the screen.
* **3D and 2D:** terrains with biomes, caves, grass and trees; FBX, GLB, COLLADA and OBJ models; sprites, sprite animation, tile maps and filled shapes; Rapier physics for both.
* **Scripts:** TypeScript edited in Monaco, with completion and errors as you type, compiled in the browser and run live in the engine. A script's public fields show in the inspector.
* **Visual scripts:** the same behaviours made of nodes instead of code: events, flow, variables, physics, sound, animation and more. They become TypeScript, which you can read as you go or keep as a script.
* **Input actions:** the keyboard, the mouse and controllers behind names such as "jump", set for each project.
* **Particles and post-processing:** fire, smoke, sparks, rain, coins and debris; bloom, colours, contact shadows and depth of field, for the whole scene or for one place in it.
* **Animation:** clips made of keys for anything on an entity, poses for characters with bones, and controllers with states and transitions.
* **Game interfaces:** screens, menus and panels in the world, laid out in a view of their own.
* **Shader graphs, prefabs and materials** as files of the project, shared by every scene.
* **Templates and examples:** new projects start empty, from a 2D starter or from a finished game.
* **Packages:** a folder of assets, with all it needs, kept in your library and added to any of your projects.
* **Sound:** audio files on entities, with distance and filters, and a mixer to make sounds and music (see [Sound](#-sound)).
* **Build game:** exports a project as a web game that plays without the editor (see [Building a game](#-building-a-game)).
* **The editor itself:**
  * Gizmos, a scene tree, an inspector and an Asset Explorer; undo for all of it.
  * Windows that dock, minimise, or move to a window of the browser's own.
  * An [editor guide](https://tugapse.github.io/omega-editor/guide/) with pictures, opened with F1 on the page about what is under the pointer.
  * Draws, triangles and frame times while you work, and quality settings for desktop and mobile.
  * English and Portuguese, and seven themes, one of them light.
  * AI assistants that speak MCP can read and change a project, when you let them.

---

## 📚 Documentation

| | Link |
| :--- | :--- |
| **📖 Editor guide** | [tugapse.github.io/omega-editor/guide](https://tugapse.github.io/omega-editor/guide/): how to use the editor, page by page, in English and [Portuguese](https://tugapse.github.io/omega-editor/guide/pt-PT/start/first-project.html). Also in the editor itself: **Help ▸ Editor Guide**, or F1 over anything |
| **🧠 Knowledge Viewer** | [tugapse.github.io/omega-editor/knowledge](https://tugapse.github.io/omega-editor/knowledge/): the editor's code as an explorable 3D graph (folders, files and how they depend on each other) |
| **Editor API reference** | [tugapse.github.io/omega-editor](https://tugapse.github.io/omega-editor/): TypeDoc pages for the editor's classes, services and functions |
| **Engine guide** | [tugapse.github.io/omega-game-engine/guide](https://tugapse.github.io/omega-game-engine/guide/): how to write scripts and games with the engine, with examples. Also in the editor: **Help ▸ Engine Guide** |
| **Engine docs** | [tugapse.github.io/omega-game-engine](https://tugapse.github.io/omega-game-engine/): the `omega-game-engine` API the editor is built on. Also in the editor: **Help ▸ Engine Documentation** |

<p align="center">
  <a href="https://tugapse.github.io/omega-editor/knowledge/" target="_blank">
    <img src="readme-assets/knowledge-viewer.png" alt="Knowledge viewer: the editor's code as a graph" width="800">
  </a>
</p>

---

## 🚀 Getting Started

The editor needs one backend: [omega-api](https://github.com/tugapse/omega-api) (open source, MIT). User scripts compile in the browser, so there is no code service.

### Prerequisites

| Tool | Needed by |
| :--- | :--- |
| Node.js + npm (22+) | editor |
| Docker with compose | API (PHP 8.5 + nginx in containers; no local PHP needed) |

### 1. Clone the repositories side by side

```bash
mkdir omega && cd omega
git clone https://github.com/tugapse/omega-api.git
git clone https://github.com/tugapse/omega-editor.git
```

### 2. Run everything

```bash
cd omega-editor
npm run dev                 # = scripts/dev.sh
```

The script installs what is missing (`npm ci`, `composer install`), starts the API in docker, runs the migrations and then `ng serve`. Open `http://localhost:4200/`, register a user and create a project. The editor reloads on source changes, and Ctrl+C stops the editor and the API.

| Command | What it does |
| :--- | :--- |
| `scripts/dev.sh` | API in docker + `ng serve` on `:4200` (live reload) |
| `scripts/dev.sh prod` | Production build of the editor, served with the API on `:8080` |
| `scripts/dev.sh stop` | Stops the API containers |
| `KEEP_API=1 scripts/dev.sh` | Leaves the API running after Ctrl+C |

Local data: SQLite in `omega-api/var/data.db`, project files in `~/omega-storage`. Check the API with `curl http://localhost:8080/api/health`.

---

## ⚙️ Configuration reference

| Where | Setting | Default |
| :--- | :--- | :--- |
| `src/environment.ts` | `apiUrl`: empty, so the editor calls `<base href>api` on its own origin (`/api` at the root) | `''` |
| `proxy.conf.mjs` / env `OMEGA_API` | Where `ng serve` forwards `/api` | `http://localhost:8080` |
| env `OMEGA_API_DIR` | Where `scripts/dev.sh` finds the API | `../omega-api` |
| env `OMEGA_STORAGE` | Project files for the local API | `~/omega-storage` |

The API's own settings (`DATABASE_URL`, `JWT_SECRET`, storage root) are in its README.

---

## 🖥️ Self-hosting

The API repository has scripts that install the API and serve this editor from your own Linux server, at the root or under a sub-path such as `/omega/`: see [`deploy/server/README.md`](https://github.com/tugapse/omega-api/blob/master/deploy/server/README.md) there.

For a sub-path, build the editor with the same base path; asset URLs, links and the API address (`<base>/api`) follow it:

```bash
npm run build -- --base-href /omega/
npm run compress      # optional: for nginx's gzip_static, which the API's scripts turn on
```

---

## 🔊 Sound

Drop an audio file on the viewport or the scene tree to get an entity that plays it there. Add an **Audio emitter** to an existing entity to give it a sound, and an **Audio listener** to hear the game from somewhere other than the main camera. Wav, mp3 and m4a play in every browser; ogg and flac in most.

Filters go on an emitter, or on the listener to change everything that is heard. Scripts play sounds and change filters too:

```ts
import { AudioEmitterBehaviour, LowPassFilter, Sound } from 'omega-game-engine';

const emitter = this.parent.getBehaviour(AudioEmitterBehaviour);
emitter?.play('horn');                                  // by the name in the inspector
const muffle = emitter?.getFilter(LowPassFilter);
if (muffle) muffle.enabled = true;                      // behind a wall
Sound.setVolume('music', 0.4);
```

**Edit ▸ Settings ▸ Project sound** sets the volumes the game starts with and how many sounds are heard at once, for Play and for the exported game. It also lists the project's own filter presets, saved from the inspector. They are kept in `Build/sound.json`.

Browsers play nothing before the first click: sounds that repeat wait for it, and the others are skipped. The [engine's guide](https://tugapse.github.io/omega-game-engine/guide/sound.html) shows how to write your own filter; registered in `main.ts`, it appears in the inspector's list.

---

## 📦 Building a game

**Build game**, in the Game menu or in the "…" menu of the project page, makes a zip with the game and its player. Extract it on any static web server (a subfolder works) or upload it to itch.io as an HTML game. It does not open by double-clicking `index.html`: browsers block modules and data on `file://`. To try it locally, run `npx serve` in the extracted folder.

```
index.html
player/            the player and the engine
game/game.json     name, version, scenes and files
game/scripts.js    the project's compiled scripts
game/assets/       the files the game uses, named by their content
```

Only files referenced by the chosen scenes, or by what they use, go in. A script that puts an asset's id together at run time needs that file ticked under "Always include". The build reads the project as saved.

Scripts change scene by name, in Play and in the exported game:

```ts
import { Scenes } from 'omega-game-engine';

await Scenes.load('Level 2'); // Scenes.names lists them, Scenes.current is the running one
await Scenes.load('Menu', { loadingScreen: false }); // without the project's loading screen
```

The loading screen is a scene of the project, chosen in Project settings ▸ Loading screen: it is shown until the next scene can be seen whole. New projects come with one.

The player's source is in `player/`. `npm run build-player` builds it into `build/player/`; `npm start` and `npm run build` do it first.

---

## 🛰️ API surface used by the editor

All routes are on the API, under `/api` on the editor's origin. All except auth and health need `Authorization: Bearer <jwt>`.

| Area | Routes |
| :--- | :--- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` |
| Health | `GET /api/health` |
| User | `GET`/`PATCH /api/users/me`, `GET`/`PUT /api/users/me/preferences` |
| Projects | `GET`/`POST /api/projects` (optional `template`), `GET`/`PATCH`/`DELETE /api/projects/{id}`, `POST …/{id}/duplicate`, `GET …/{id}/export`, `POST /api/projects/import`, `GET /api/project-templates` |
| Assets | `GET`/`POST /api/projects/{id}/assets`, `GET`/`PATCH`/`DELETE …/assets/{assetId}`, `GET`/`PUT …/assets/{assetId}/text`, folders and trash under `…/assets` |
| Packages | `GET`/`POST /api/packages`, `PATCH`/`DELETE /api/packages/{id}`, `POST /api/projects/{id}/packages/{packageId}` |

---

## 🛠 Development commands (editor)

What each script does, how to use it and when: [`scripts/README.md`](scripts/README.md).

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Editor + API locally (see Getting Started) |
| `npm start` | Dev server on `:4200` (needs the API on `:8080`) |
| `npm run build` | Production build into `dist/` |
| `npm run compress` | After a build: a `.gz` beside each large file, for a server that sends them as they are (nginx's `gzip_static`) |
| `npm run build-player` | The player of exported games into `build/player/` |
| `npm run build-rapier` | The physics (Rapier) with its WebAssembly in a file of its own, into `build/rapier/` (part of `start`, `build` and `npm test`) |
| `npm run watch` | Development build in watch mode |
| `npm test` | Unit tests (Karma + Jasmine) |
| `npm run check-templates` | Checks the project templates of `../omega-api`: files, types, scripts and tests |
| `npm run build-help` | The editor guide, from `help/` into `build/help` (part of `start` and `build`) |
| `node scripts/help-draft.mjs` | Has the AI server draft pages of the guide, or compare them with the code (`status` lists those whose code changed) |
| `node scripts/help-translate.mjs` | Has the AI server translate the pages that are new or changed (`--check` lists them) |
| `node scripts/help-images.mjs` | Takes the guide's pictures in the running editor |
| `npm run build-docs` | The API docs (TypeDoc) and the editor guide into `docs/` (published at [tugapse.github.io/omega-editor](https://tugapse.github.io/omega-editor/), with the Knowledge viewer at [/knowledge/](https://tugapse.github.io/omega-editor/knowledge/)) |

### Made with JarvisAI

The commands above that ask the AI server use [**JarvisAI**](https://github.com/tugapse/jarvisai), my own open source assistant, which runs on local models. It reads the code to make the [Knowledge Viewer](https://tugapse.github.io/omega-editor/knowledge/)'s map and the documentation of each file (`ai knowledge build`), and it drafts, checks and translates the pages of the editor guide. You only need it to make those again: the editor builds and runs without it.
