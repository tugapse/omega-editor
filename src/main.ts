import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { appUrl } from './app/app-url';
import { loadLocale } from './i18n/i18n';

import './app/extensions/string-extensions';

import * as OmegaEngine from 'omega-game-engine';
(window as any)['omega-game-engine'] = OmegaEngine;

// The texts first: components read them while they render.
loadLocale(appUrl)
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err) => console.error(err));
