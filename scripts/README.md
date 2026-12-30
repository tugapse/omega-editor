# Scripts

The tools that run, build, check and document the editor. Run them from the root of the repository, after `npm ci`.

Most of them already run by themselves, before `npm start`, `npm run build` or `npm test`. **Day to day, `npm run dev` and `npm test` are enough**; the others are for the situations below.

## Which one do I need?

| I want to… | Run |
|---|---|
| Work on the editor, with its API | `npm run dev` |
| Try the production build on this machine | `npm run dev -- prod` |
| Stop the API | `npm run dev -- stop` |
| See a text I changed in `locales/` | `node scripts/locales.mjs` |
| See a change to the player of exported games (`player/`) | `npm run build-player` |
| See a change to the guide (`help/`) | `npm run build-help` |
| Look for mistakes in the guide | `node scripts/help.mjs --check` |
| Know which guide pages are behind the code | `node scripts/help-draft.mjs status` |
| Know which guide pages need translating | `node scripts/help-translate.mjs --check` |
| Check the project templates of omega-api | `npm run check-templates` |
| Put a build on a small server, such as a Raspberry Pi | `npm run build`, then `npm run compress` |
| Update the documentation for a release | `npm run build-docs` |

## What runs by itself

| Command | Runs first |
|---|---|
| `npm start`, `npm run build` | `locales.mjs`, `rapier.mjs`, `player.mjs`, `help.mjs` |
| `npm test` | `locales.mjs`, `help.mjs --check`, `rapier.mjs`, and the type check of `player/` |
| `npm run dev` | The same as `npm start` (or as `npm run build`, with `prod`) |
| `npm run build-docs` | `rapier.mjs`, `help.mjs`, TypeDoc, then `docs-postbuild.mjs` |

`npm run watch`, `npx ng serve` and `npx ng build` skip all of this: they use what the last run left in `build/`, and fail when there is nothing there.

## Running

### `dev.sh`

Starts the API in docker and the editor with live reload, at <http://localhost:4200>. It clones omega-api beside this repository when it is missing, installs what both need and updates the database.

```bash
npm run dev                  # Ctrl+C stops the editor and the API
npm run dev -- prod          # the production build, at http://localhost:8080
npm run dev -- stop          # stops the API
KEEP_API=1 npm run dev       # leaves the API running after Ctrl+C
```

Needs docker with compose, and the Node version in `.nvmrc` (it switches with nvm when it can).

| Variable | What it is | Default |
|---|---|---|
| `OMEGA_API_DIR` | The folder of omega-api | `../omega-api` |
| `OMEGA_STORAGE` | Where the projects' files are kept | `~/omega-storage` |
| `KEEP_API` | Any value: Ctrl+C does not stop the API | |

## Building

### `locales.mjs`

Turns the text catalogs, `locales/<language>/*.lang`, into what the editor reads: `src/i18n/built-in.ts` (English) and `assets/locales/<language>.json` (the others).

**When:** after changing a `.lang` file while the editor is running. Commit the catalogs and the generated files together, and never edit the generated ones: the next run overwrites them.

```bash
node scripts/locales.mjs
node scripts/locales.mjs --check    # only says whether they are out of date
```

### `rapier.mjs`

Takes the WebAssembly of the physics engine (Rapier) out of its JavaScript into a file of its own, which is smaller and starts faster. Writes `build/rapier/`.

**When:** after updating the engine or Rapier, if you do not restart with `npm start`. It stops with an error when a new version of Rapier is packed in another way. Command: `npm run build-rapier`.

### `player.mjs`

Builds the player, the page that exported games run in, from `player/` into `build/player/`. The editor copies it into each game it exports.

**When:** after changing `player/` while the editor is running. Use `npm run build-player`, which runs `rapier.mjs` first: the player needs its files.

### `compress.mjs`

Writes a `.gz` beside each large file of the build, so that the server sends it as it is instead of compressing it at each visit (nginx's `gzip_static`).

**When:** after `npm run build`, for a small server of your own. A host that compresses by itself does not need it.

```bash
npm run compress                       # dist/omega-editor/browser
node scripts/compress.mjs <folder>     # another folder; replaces every .gz in it
```

## The guide

The guide is what F1 opens in the editor. Its pages are Markdown, in `help/`, listed in `help/pages.txt`.

After changing the editor:

1. `node scripts/help-draft.mjs status` lists the pages whose code changed.
2. Correct the English pages by hand, or start from a draft of `help-draft.mjs write`.
3. `node scripts/help.mjs --check` looks for mistakes.
4. `node scripts/help-draft.mjs reviewed <page>` notes that the page agrees with the code.
5. `node scripts/help-translate.mjs` translates what changed. Read the result.

A page is named as in `pages.txt`, for example `content/packages`.

### `help.mjs`

Builds the guide into `build/help/`. A text of the editor, a page, a section or a picture that does not exist stops it. `--check` writes nothing, and also compiles the scripts shown in the pages.

### `help-draft.mjs`

Has an AI model write or check pages, from the code behind them.

```bash
node scripts/help-draft.mjs status             # pages whose code changed since they were reviewed
node scripts/help-draft.mjs write <page>…      # drafts, into build/help-drafts/; the pages are not touched
node scripts/help-draft.mjs check [page…]      # what is wrong in the pages, all when none is given
node scripts/help-draft.mjs reviewed [page…]   # notes that they agree with the code, all when none is given
```

### `help-translate.mjs`

Has an AI model translate the pages. One without a translation shows in English.

```bash
node scripts/help-translate.mjs --check           # what needs translating, and translations that lost something
node scripts/help-translate.mjs                   # translates the pages that are new or changed
node scripts/help-translate.mjs <page>…           # these ones, over the translation there is
node scripts/help-translate.mjs --done [page…]    # notes that translations edited by hand are up to date
```

> `write`, `check` and the translations need the `ai` command with a model set up. `status`, `reviewed`, `--check` and `--done` do not.

### `help-images.mjs`

Takes the guide's pictures (`help/images/`) in a running editor, with sample projects that it creates and deletes.

**When:** the look of the editor changed. Start the editor first; it needs Chrome and an account, in a JSON file with `username` and `password`. Keep that file out of the repository.

```bash
OMEGA_ACCOUNT=<file> node scripts/help-images.mjs            # all of them
OMEGA_ACCOUNT=<file> node scripts/help-images.mjs <name>…    # some, by their names in scripts/help/images/shots.mjs
```

| Variable | What it is | Default |
|---|---|---|
| `EDITOR_URL` | The editor to use | `http://localhost:4200` |
| `IMAGES_TO` | Another folder for the pictures, to compare before replacing; also gets a picture of what failed | `help/images` |
| `CHROME_BIN` | The Chrome to use | `google-chrome` |

## Checking and documenting

### `check-templates.mjs`

Checks the project templates of omega-api, the ones offered in **New project**: their files and references, the types of their scripts, that they compile, and their tests.

**When:** after adding or changing a template, and after updating the engine.

```bash
npm run check-templates                 # all of them
npm run check-templates -- <id>…        # some, by the name of their folder
```

`TEMPLATES_ROOT` is the folder of the templates, `../omega-api/templates/projects` by default.

### `docs-postbuild.mjs`

The last step of `npm run build-docs`; it is not meant to run alone. Adds the links to the guide and to the Knowledge Viewer to the first page of `docs/`, copies the guide to `docs/guide/`, and removes old files of the viewer.

**When:** `npm run build-docs` at each release, with the result committed.

## Folders

These hold parts of the scripts above and are not run by themselves.

| Folder | Used by |
|---|---|
| `lib/` | Reads the `.lang` catalogs: `locales.mjs` and the guide's scripts |
| `help/` | The `help*.mjs` scripts; `help/images/` is only for the pictures |
| `templates/` | `check-templates.mjs` |

What the scripts write in `build/` and `dist/` is not in git and can be deleted: the next run makes it again. The exception is a draft of the guide in `build/help-drafts/` that you still want.

### `species-images.mjs`

Takes the pictures of the tree species and kinds of grass (`assets/species/`, grass as `grass-<id>`) that the Prop Creator offers. It needs Chrome (`CHROME_BIN` names another), and no editor running.

**When:** a species is new or changed (`src/editor/props/generators/tree/presets/`), or trees are drawn another way.

```bash
node scripts/species-images.mjs            # all of them
node scripts/species-images.mjs oak palm   # some
```
