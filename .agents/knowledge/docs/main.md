# Omega Editor Application Entry Point (`src/main.ts`)

This file is responsible for initializing the Omega Editor application by loading the necessary locale and subsequently bootstrapping the Angular application instance.

## Look here to
- How do I change the locale used when starting the application?
- Where should I modify the Angular application configuration before bootstrapping?
- How do I ensure the `omega-game-engine` is available globally before the app starts?
- What happens if the locale loading fails during startup?

## Not here
- The specific structure or components of the Angular application itself: see [app/app.md](/app/app.md).
- The details of the application configuration object: see [app/app.config.md](/app/app.config.md).
- The logic for handling URL parsing: see [app/app-url.md](/app/app-url.md).

## How it works
### Application Bootstrap Flow
1. `loadLocale(AppUrl.to)` is called to asynchronously load the required locale based on the URL provided by `AppUrl.to`.
2. Upon successful locale loading, `bootstrapApplication(App, appConfig)` is executed, starting the Angular application using the `App` component and `appConfig`.
3. If `loadLocale` or `bootstrapApplication` fails, the error is caught and logged to the console via `.catch((err) => console.error(err))`.

## Changing it
### Changing the Initial Locale Source
1. Modify the `AppUrl.to` accessor in [app/app-url.md](/app/app-url.md) to point to a different source or logic for determining the locale.
2. Ensure the new source is compatible with the expected return type of `loadLocale` in [i18n/i18n.md](/i18n/i18n.md).

### Modifying Angular Startup Configuration
1. Update the settings within the `appConfig` object defined in [app/app.config.md](/app/app.config.md).
2. If the change requires custom initialization logic before bootstrapping, consider modifying the `App` component in [app/app.md](/app/app.md).

## Contracts & pitfalls
- The application relies on `loadLocale` successfully resolving before `bootstrapApplication` is called; failure in locale loading halts the application startup process.
- The global availability of `omega-game-engine` is established by assigning the imported `OmegaEngine` to `(window as any)['omega-game-engine']` before any other initialization logic runs.

## Configuration
No configuration.
