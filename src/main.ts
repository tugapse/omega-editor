/**
 * Entry point for the Omega Editor application.
 * This script initializes the application by loading the specified locale and then bootstrapping the Angular application.
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { loadLocale } from './i18n/i18n';

import './app/extensions/string-extensions';

import * as OmegaEngine from 'omega-game-engine';
import { AppUrl } from './app/app-url';

(window as any)['omega-game-engine'] = OmegaEngine;

// The texts first: components read them while they render.
loadLocale(AppUrl.to)
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err) => console.error(err));