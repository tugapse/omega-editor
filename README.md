# Omega Editor

<p align="center">
  <a href="readme-assets/image.png" target="_blank">
    <img src="readme-assets/image.png" alt="Omega Editor Day Scene" width="400">
  </a>
  <a href="readme-assets/image1.png" target="_blank">
    <img src="readme-assets/image1.png" alt="Omega Editor Night Scene" width="400">
  </a>
</p>

**Omega Editor** is a web-based 2D/3D game engine and editor built with Angular and WebGL.

This is an ongoing personal project rather than a commercial product. I built it as a practical sandbox to apply and consolidate years of learning in Angular architecture, game systems design, and low-level engine development. While it is very much a work in progress, it already features a robust rendering pipeline supporting custom shaders, complex materials, dynamic lighting, and shadows. Beyond rendering, the editor provides deep visibility into the engine's state, allowing for live inspection of entities, components, and underlying engine code directly through the UI.

## 🌌 The Omega Ecosystem

The editor is one of three pieces. Locally it needs two processes, the editor and the API (`npm run dev` starts both).

| Piece | Repository | Stack | Local port | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Omega Editor** (this repo) | [`tugapse/omega-editor`](https://github.com/tugapse/omega-editor) | Angular 22, Monaco, esbuild-wasm | `4200` | UI, inspectors, scene management, code editor; compiles user scripts in the browser |
| **Omega API** | [`tugapse/omega-api`](https://github.com/tugapse/omega-api) (MIT) | Symfony 7.4, Doctrine (SQLite/MariaDB), JWT | `8080` | Auth, users, projects, assets |
| **Omega Engine** | npm [`omega-game-engine`](https://www.npmjs.com/package/omega-game-engine) | TypeScript, WebGL, Rapier | – | Rendering, ECS and physics core |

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
* Scripts are ordinary project assets. The editor type-checks them with Monaco, bundles them with esbuild-wasm and saves the result as the asset `Build/scripts.js`.

## ✨ Key Features

* **Entity-Component-System (ECS) and live inspection:** granular control over entities through a modular behaviour system. The editor lets you inspect and change entities, their components and raw engine code in real time.
* **WebGL2 rendering:** a forward pipeline with an off-screen scene target, HDR and tone mapping, a post-effect stack, custom shaders and materials, ambient/directional/point/spot lights and real-time shadows for directional, spot and point lights (one shadow atlas).
* **Custom user logic and scripting:** user TypeScript is edited in Monaco, compiled in the browser and run live in the engine. The day/night cycle in the screenshots (with configurable moon phases and shadow transitions) is one example of a custom behaviour.
* **Editor tooling:**
  * Interactive 3D transform gizmos (translate, rotate, scale).
  * Real-time performance profiling (FPS, Update, Render and Idle ms).
  * Projects created from templates: **Empty** or **Sample** (a scene with lights, primitives and textures). User files live in the project, never in the editor.
  * Menu bar (File, Edit, Entity, View, Game, Window, Help) with keyboard access (F10) and the shortcuts listed under Help.
  * Scene tree with an add menu (empty object, cube, sphere, plane, quad, cylinder, torus) and drag-and-drop parenting and ordering.
  * Inspector docked on the right, with Unity-style texture slots (pick from the project or drop from the Asset Explorer; empty slots show magenta).
  * Integrated asset and project management.
  * **3D sound**: audio files on entities, with distances, filters and previews (see [Sound](#-sound)).
  * **Build game**: exports a project as a web game that plays without the editor (see [Building a game](#-building-a-game)).
  * UI theming (e.g. "Autumn Rust" and "Default").

---

## 📚 Documentation

| | Link |
| :--- | :--- |
| **🧠 Knowledge Viewer** | [tugapse.github.io/omega-editor/knowledge](https://tugapse.github.io/omega-editor/knowledge/): the editor's code as an explorable 3D graph (folders, files and how they depend on each other) |
| **Editor API reference** | [tugapse.github.io/omega-editor](https://tugapse.github.io/omega-editor/): TypeDoc pages for the editor's classes, services and functions |
| **Engine docs** | [tugapse.github.io/omega-game-engine](https://tugapse.github.io/omega-game-engine/): the `omega-game-engine` API the editor is built on |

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
| `scripts/dev.sh prod` | Production build of the editor, served with the API on `:8080`, like the server |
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

The API repository has scripts that install the API and serve this editor from one Debian or Raspberry Pi OS server (php-fpm + nginx), at the root or under a sub-path such as `/omega/`: see [`deploy/server/README.md`](https://github.com/tugapse/omega-api/blob/master/deploy/server/README.md) there.

For a sub-path, build the editor with the same base path; asset URLs, links and the API address (`<base>/api`) follow it:

```bash
npx ng build --base-href /omega/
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

**View > Windows > Project Sound** sets the volumes the game starts with and how many sounds are heard at once, for Play and for the exported game. It also lists the project's own filter presets, saved from the inspector. They are kept in `Build/sound.json`.

Browsers play nothing before the first click: sounds that repeat wait for it, and the others are skipped. The engine's README shows how to write your own filter; registered in `main.ts`, it appears in the inspector's list.

---

## 📦 Building a game

**Build game**, on the project page, makes a zip with the game and its player. Extract it on any static web server (a subfolder works) or upload it to itch.io as an HTML game. It does not open by double-clicking `index.html`: browsers block modules and data on `file://`. To try it locally, run `npx serve` in the extracted folder.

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
```

The player's source is in `player/`. `npm run build-player` builds it into `build/player/`; `npm start` and `npm run build` do it first.

---

## 🚢 Deploy (production)

Production is https://editor.omegagameengine.com (Hostinger shared hosting). This repository deploys the editor with its own pipeline (`.github/workflows/deploy-hostinger.yml`): every push to `master` runs `npm run build` and copies the build to the site folder. The API is deployed separately.

Pushes to `develop` deploy nothing. The usual path is a git-flow release: merging `release/x.y.z` into `master` and pushing deploys it. If an editor feature needs a new API route, release the API first.

To run the pipeline again without new code (after a failure, or to republish `master`):

```bash
gh workflow run deploy-hostinger.yml --repo tugapse/omega-editor --ref master
```

or GitHub → **Actions** → "Deploy to Hostinger" → **Run workflow**. To follow a run:

```bash
gh run list --repo tugapse/omega-editor --limit 3
gh run watch --repo tugapse/omega-editor
```

The pipeline needs the repository secrets `SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_KEY` and `SSH_KNOWN_HOSTS`.

---

## 🛰️ API surface used by the editor

All routes are on the API, under `/api` on the editor's origin. All except auth and health need `Authorization: Bearer <jwt>`.

| Area | Routes |
| :--- | :--- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` |
| Health | `GET /api/health` |
| User | `GET`/`PATCH /api/users/me`, `GET`/`PUT /api/users/me/preferences` |
| Projects | `GET`/`POST /api/projects` (optional `template`), `GET`/`PATCH`/`DELETE /api/projects/{id}`, `GET /api/project-templates` |
| Assets | `GET`/`POST /api/projects/{id}/assets`, `GET`/`PATCH`/`DELETE …/assets/{assetId}`, `GET`/`PUT …/assets/{assetId}/text` |

---

## ⚠️ Known issues

The full, current list is in the bugs sheet (see `BUGS.md`).

---

## 🛠 Development commands (editor)

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Editor + API locally (see Getting Started) |
| `npm start` | Dev server on `:4200` (needs the API on `:8080`) |
| `npm run build` | Production build into `dist/` |
| `npm run build-player` | The player of exported games into `build/player/` |
| `npm run watch` | Development build in watch mode |
| `npm test` | Unit tests (Karma + Jasmine) |
| `npm run build-docs` | TypeDoc API docs into `docs/` (published at [tugapse.github.io/omega-editor](https://tugapse.github.io/omega-editor/), with the Knowledge viewer at [/knowledge/](https://tugapse.github.io/omega-editor/knowledge/)) |

`AgentDocs/` holds per-file architecture notes, written for AI agents and newcomers.

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) 20.1.3. Run `ng generate component <name>` to scaffold (also `directive`, `pipe`, `service`, `class`, `guard`, `interface`, `enum`, `module`). See the [Angular CLI reference](https://angular.dev/tools/cli).
