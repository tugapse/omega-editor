# main.ts (`src/main.ts`)

This file is responsible for initializing the application by loading localization data and then bootstrapping the main Angular application component.

## Look here to
- change the initial URL used to load the correct locale
- modify the application configuration used during bootstrap
- alter the sequence of initialization steps before the application renders
- hook into the global 'omega-game-engine' object

## Not here
- details on how the application component (`App`) is structured ([app/app.md](/app/app.md)).
- the specific structure of the application configuration ([app/app.config.md](/app/app.config.md)).
- the implementation of locale loading ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Application Bootstrap Flow
1. `loadLocale(appUrl)` is called to asynchronously load the necessary locale data based on the URL provided by `appUrl`.
2. Upon successful loading, `bootstrapApplication(App, appConfig)` is executed, starting the Angular application using the `App` component and `appConfig`.
3. If `loadLocale` fails, the error is caught and logged to the console via `console.error(err)`.

## Changing it
### Changing the Initial Locale Source
1. Modify the value exported by `appUrl` ([app/app-url.md](/app/app-url.md)).
2. Verify that `loadLocale` correctly handles the new URL structure.

### Modifying Application Startup Dependencies
1. Update the configuration object imported from `appConfig` ([app/app.config.md](/app/app.config.md)).
2. Ensure any necessary side effects in `app/extensions/string-extensions.ts` ([app/extensions/string-extensions.md](/app/extensions/string-extensions.md)) are compatible with the new configuration.

## Contracts & pitfalls
- The application bootstrap is entirely dependent on the successful completion of `loadLocale(appUrl)`. Failure halts the rendering process.
- The global `window['omega-game-engine']` is set immediately upon module load, before locale loading begins.
- The `App` component relies on the locale being available before it renders correctly.

## Configuration
No configuration.
