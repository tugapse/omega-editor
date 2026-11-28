# Plan: compile user scripts in the browser (drop omega-code-service)

Goal: the product becomes **Angular editor + PHP API only**. User scripts (TypeScript) are stored as normal project assets and compiled in the browser. No Node service, no VM and no server-to-server traffic, so everything fits on Hostinger shared hosting.

Status, 2026-11-28:
- Steps 1–4 are done and merged into develop in omega-editor and omega-api-php, not pushed.
- Tested in headless Chrome against the local stack:
  - a type error blocks the build;
  - the compile takes about 0.3–0.6 s, including the first wasm load;
  - `Build/scripts.js` is saved, and its `Game` extends the engine's `Engine`;
  - a new project gets `Scripts/main.ts`.
- The Hostinger PoC (step 5) is live with the manual deploy. CI is waiting for the GitHub secrets.
- Step 6 (archive omega-code-service) is still open.

## Decisions

| Topic | Decision |
| :-- | :-- |
| Where scripts live | Project assets under `Scripts/`, in each user's project: `{storageRoot}/{userId}/projects/{projectId}/Scripts/...`, the same tree as every other asset. |
| Compiled bundle | Saved as an asset (proposed `Build/scripts.js`), so a project opens without compiling and a future "publish game" already has it. |
| Bundler | `esbuild-wasm`, loaded lazily (only when scripts are compiled), in a worker. |
| Type checking | Monaco's built-in TypeScript worker. The `typescript` package is not added. |
| Engine typings | Shipped with the editor build (`assets/engine/omega-game-engine.d.ts`), so they always match the engine that runs. |
| omega-code-service | Archive the repo. Remove the gateway from omega-api-php. |
| The GCP VM idea (`omega-code-service/agent_task.md`) | Dropped. |

## How it works today

- `src/code-editor/asset-code.service.ts` makes 8 calls to `/api/projects/{pid}/code/*`: tree, files CRUD, engine-typings, workspace-typings and compile. The PHP API forwards them to omega-code-service through `CODE_SERVICE_URL`.
- `src/code-editor/editor/code-editor.component.ts:484` compiles on the server and maps the returned diagnostics to Monaco markers (`"compiler"` owner).
- `src/editor/services/editor.service.ts:171` fetches `/code/bundle` with the JWT, imports it from a blob URL and expects `export class Game extends Engine`.
- omega-code-service:
  - stores scripts in `{root}/{user}/projects/{pid}/src`
  - type-checks with `typescript` against the engine `.d.ts`
  - bundles with esbuild, resolving `omega-game-engine` to `window['omega-game-engine']` (see `omega-code-service/src/compiler.ts`, around line 244)
  - scaffolds `src/main.ts` from `templates/game.example`, with more templates in `behaviour.example` and `class.example`

## Target flow

```
Monaco (models file:///Scripts/**/*.ts + engine .d.ts)
  └─ save → PUT /api/projects/{pid}/assets/{aid}/text
  └─ compile:
       1. save dirty files
       2. Monaco TS worker → semantic + syntactic diagnostics → markers; stop on errors
       3. esbuild-wasm (virtual fs from the in-memory Scripts/ files) → ESM bundle
       4. upload as Build/scripts.js (PUT .../raw, or POST upload on first compile)
       5. reload the game module
Open project → find the Build/scripts.js asset → GET with JWT → blob URL → import()
```

## Steps

### 1. Editor: engine typings and Monaco (omega-editor)
- `angular.json`: also copy `node_modules/omega-game-engine/dist/omega-game-engine.d.ts` to `/assets/engine/`, in both build configs, next to `omega-game-engine.js`.
- `monaco.service.ts`:
  - Load the `.d.ts` once, wrapped in `declare module 'omega-game-engine' { ... }`, and add it with `addExtraLib`.
  - Compiler options: `ES2022`, `ESNext`, `Bundler` resolution and `strict`, the same as the old scaffolded tsconfig.
- Open every `Scripts/**/*.ts` as a Monaco model (`file:///Scripts/...`) so imports between files type-check.
- Diagnostics come from `monaco.languages.typescript.getTypeScriptWorker()` (`getSemanticDiagnostics` and `getSyntacticDiagnostics` for each model).

### 2. Editor: in-browser compiler
- Add the `esbuild-wasm` dependency, pinned to the same major as today's esbuild. Copy `esbuild.wasm` to `/assets/esbuild/`.
- New `BrowserCompilerService` (in `src/code-editor/`):
  - Lazy `esbuild.initialize({ wasmURL, worker: true })`, once.
  - `build({ entryPoints: ['Scripts/main.ts'], bundle: true, format: 'esm', write: false, plugins: [virtualFs, engineGlobal] })`.
    - `virtualFs` resolves relative imports from the in-memory file map.
    - `engineGlobal` is a port of the code-service shim that maps `omega-game-engine` to `window['omega-game-engine']`.
  - Returns `{ code, errors }`. esbuild errors also become markers.
- The `CompileResult` model changes or is replaced, because the diagnostics no longer come from the server.

### 3. Editor: scripts on top of AssetService
- Rewrite `AssetCodeService` (keep the method names where that helps the component):

| Old call | New implementation |
| :-- | :-- |
| tree | List the project assets with `virtualPath` starting `Scripts/` and build the `WorkspaceNode` tree from them. |
| read | `GET .../assets/{aid}/text` |
| update | `PUT .../assets/{aid}/text` |
| create | Upload a new file to `Scripts/<path>`, with content from a template. |
| delete | `DELETE .../assets/{aid}` |
| typings | Local: the `.d.ts` from step 1. |
| compile | `BrowserCompilerService` |

- Move the file templates (`game.example`, `behaviour.example`, `class.example`) from omega-code-service into the editor.
- A project with no `Scripts/main.ts` gets one from `game.example` the first time the code editor opens.
- `editor.service.ts:171`: load `Build/scripts.js` as an asset instead of `/code/bundle`. If it is missing, the project has no scripts (same behaviour as today's 404).
- Hide `Build/` from the Asset Explorer, or show it read-only. **Decide when implementing.**

### 4. API (omega-api-php)
- Remove `AssetCodeController`, `ScriptsController` (legacy `/scripts/compile`), the code-service gateway service, `CODE_SERVICE_URL` (`.env`, `services.yaml`, deploy README) and their tests and mocks.
- Check that `.ts` and `.js` uploads get a sensible `assetType`/`mimeType` (`script`, `text/typescript`, `application/javascript`) and that the `/text` endpoints accept them.
- Optional: `GET /api/projects/{pid}/assets/by-path?path=Build/scripts.js`. The editor can then find the bundle without listing every asset. Otherwise the editor lists and filters.
- Optional: project templates (`templates/projects/*/Files/Scripts/...`) can now ship scripts and a prebuilt bundle.

### 5. Deploy on Hostinger (Unlimited Web Hosting, shared)

**Server facts** (confirmed by Hostinger support on 2026-11-28):
- SSH is enabled on a non-22 port, and rsync over SSH works. No keys are added yet.
  - The host, port and user are not written here, because this repo is public. They go in the GitHub secrets (and the maintainer's private notes).
- Docroot: `~/domains/omegagameengine.com/public_html/editor`.
  - It already holds an **old editor build** and an `.htaccess`. Back it up before the first deploy.
- LiteSpeed, with `.htaccess` and `mod_rewrite`.
  - **Symlinks are disabled** (the PHP `symlink()` function too), so `/api` cannot be a symlink.
  - There is no `open_basedir`, so PHP can use `~/omega/*`.
- PHP 8.5.13, the same for web and CLI. The CLI is `/opt/alt/php85/usr/bin/php`, with Composer 2.9.8.
  - The required extensions are on, including `sodium`.
  - Limits: `upload_max_filesize` and `post_max_size` 100M, `memory_limit` 256M, `max_execution_time` 120.
- Database: MariaDB, database `<user>_omega_api`, user `<user>_omega_api_user`. The password is set by the owner in hPanel.
  - Host, port and server version are **not confirmed yet**. Check over SSH with `mysql -u … -p -e "select version()"` (probably `localhost:3306`).
- SSL: active, with an HTTPS redirect.

**hPanel's Git auto-deploy alone is not enough.** It only copies the repo, and neither repo is deployable as is:
- the editor needs `ng build`
- the API needs `vendor/` and migrations

Chosen route: **GitHub Actions builds, then deploys over SSH** (rsync), from the release branches (editor `master`, API `main`).

**Server layout.** No symlinks, so the docroot gets a small include shim:
```
~/domains/omegagameengine.com/public_html/editor/
    index.html, *.js, assets/...      ← editor build (dist/omega-editor/browser)
    .htaccess                          ← /api/* → omega-api.php ; SPA fallback → index.html
    omega-api.php                      ← <?php return require '/home/<user>/omega/api/public/index.php';
~/omega/api/                           ← API code + vendor/ + .env.local (server only, never in git)
~/omega/storage/                       ← OMEGA_PROJECTS_STORAGE_ROOT (outside the docroot)
```

About the shim:
- It is named `omega-api.php` on purpose. A shim at `api/index.php` would make Symfony see `/api` as the base URL and strip it from every route, because all routes are prefixed `/api`.
- With `omega-api.php` at the root, the base URL stays empty and `/api/health` still matches. **Verify this on the server** (`curl https://editor.omegagameengine.com/api/health`).
- The front controller resolves its project dir from its own `__DIR__`, so including it from elsewhere works.
- The shim is part of the editor deploy, or of a separate `deploy/` folder copied once. Never delete it with `rsync --delete`.

`.htaccess` sketch:
```apache
RewriteEngine On
RewriteRule ^api(/.*)?$ omega-api.php [L,QSA]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
# Keep the Authorization header for the API (LiteSpeed/Apache may drop it).
RewriteCond %{HTTP:Authorization} .
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
AddType application/wasm .wasm
<Files "index.html">
  Header set Cache-Control "no-cache"
</Files>
```
- The `Authorization` passthrough matters: the JWT login breaks without it. Test it early.
- The nginx vhost in `omega-api-php/deploy/nginx` stays as the reference for a VPS or local setup.

**Workflows:**
- **Editor:**
  1. `npm ci`
  2. `ng build`
  3. rsync `browser/` to the docroot with `--delete`, excluding `omega-api.php` and `.htaccess` (versioned in the repo and copied deliberately)
- **API:**
  1. rsync the code to `~/omega/api`, excluding `vendor/`, `.env.local`, `var/` and `.git`
  2. over SSH, with `/opt/alt/php85/usr/bin/php` and `composer2`, run in `~/omega/api`:
     1. `composer install --no-dev -o`
     2. `bin/console doctrine:migrations:migrate -n`
     3. `bin/console cache:clear`

  Composer runs on the server, so the platform (PHP 8.5) matches exactly.
- Secrets in each GitHub repo: `SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_KEY` (a deploy-only key; the private part lives only in GitHub).

**Compatibility:**
- Run the API test suite on **PHP 8.5** (Docker `php:8.5-cli`) before the first deploy. Local tests so far ran on an older PHP image.
- Check the Doctrine migration against **MariaDB**, with `DATABASE_URL` `serverVersion=mariadb-<x.y.z>` set to the confirmed server version.

**One-time setup:**
1. (Owner) Set the DB user's password in hPanel.
2. (Owner) Add the deploy key's public part in hPanel → SSH.
3. Over SSH:
   1. Create `~/omega/api` and `~/omega/storage`.
   2. Back up the current docroot.
   3. Confirm the DB host and version.
   4. Write `~/omega/api/.env.local` with `APP_ENV=prod`, `APP_SECRET`, `DATABASE_URL`, `JWT_SECRET` and `OMEGA_PROJECTS_STORAGE_ROOT=/home/<user>/omega/storage`.

Prerequisite: **omega-api-php has no git remote yet.** Create the GitHub repo and push `main`/`develop` before the API workflow can exist.

### 6. Retire omega-code-service
- Add a note at the top of its README that it is archived and replaced by in-browser compilation (this plan).
- Archive it on GitHub (the user does this; it is an outward-facing action).
- Its untracked `agent_task.md`, `temp*.md` and `run.sh` are obsolete. Ask before deleting them.

## PoC on Hostinger first (before the browser compiler)

The current editor + API already work without scripts: a project with no bundle still loads its scenes. A first PoC can therefore go online **before** steps 1–4, with a manual deploy, and CI comes after.

1. **Local prep:**
   - API tests on PHP 8.5 (Docker).
   - Add `deploy/hostinger/.htaccess` and `omega-api.php` (step 5).
   - Production `ng build` of the editor (`apiUrl: ''` is already on develop).
2. **Access:**
   - (Owner) Set the DB password in hPanel.
   - (Owner) Add the public part of a dedicated key (`~/.ssh/omega_hostinger`) in hPanel → SSH.
3. **Server setup over SSH:**
   - Back up the docroot.
   - Create `~/omega/{api,storage}`.
   - Confirm the DB host and version.
   - Write `.env.local`: generate `APP_SECRET` and `JWT_SECRET` on the server with `openssl rand`; the owner types the DB password.
4. **Manual deploy:**
   - rsync the API (no `vendor/`), then `composer install --no-dev -o` and `doctrine:migrations:migrate` on the server.
   - rsync the editor build, the `.htaccess` and the shim.
5. **Smoke test** on https://editor.omegagameengine.com:
   - `/api/health`
   - register and login (proves `Authorization` reaches PHP)
   - create a project from `showcase`
   - textures load
   - upload an asset
   - reload a deep route
   - Compile and the script bundle fail softly until the browser compiler exists.
6. **Automate:**
   - Make omega-api-php a **private** GitHub repo and push it.
   - Add the two GitHub Actions workflows with the SSH secrets.
7. **Then** steps 1–4 of this plan (browser compiler), and remove the code-service gateway.

## Verification
1. Unit tests in the editor for the tree builder (assets → `WorkspaceNode`) and for `BrowserCompilerService`: multi-file imports, the engine import shim and reporting of syntax errors.
2. PHP API tests still green after the gateway is removed. The script asset upload/text round trip is covered.
3. Production build (`ng build`):
   - `esbuild.wasm` and `omega-game-engine.d.ts` are in `dist`.
   - The esbuild chunk loads only when the code editor is opened, which you can check in the Network tab.
4. E2E with only nginx + php-fpm running (no Node at all):
   - register
   - create a project
   - open the code editor (`main.ts` is created)
   - add a behaviour in a second file and import it
   - a type error shows a marker and blocks the compile
   - fix it and compile; `Build/scripts.js` appears
   - reload the page; the scene runs the script without compiling
5. On Hostinger: same E2E on `editor.omegagameengine.com`.

## Open questions
- DB host, port and MariaDB server version (step 5, over SSH).
- On the server: the `omega-api.php` shim keeps `/api` routes intact, and `Authorization` reaches PHP.
- Bundle path and visibility (`Build/scripts.js`, hidden or read-only).
- Compile automatically on save, or only with the button. Today it is only the button.
