import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { Editor } from '../editor/editor';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { HomeComponent } from './components/home/home.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { OAuthAuthorizeComponent } from './components/oauth-authorize/oauth-authorize.component';
import { CODE_ROUTE, EDITOR_ROUTE } from './routing/editor-reuse.strategy';
import { codeWindowGuard } from 'src/code-editor/code-window.guard';
import { CodeWorkspaceComponent } from 'src/code-editor/editor/code-editor.component';

/**
 * @description Defines the application routing structure for the Omega Editor.
 * This configuration maps specific URL paths to their corresponding Angular components,
 * enforcing authentication guards where necessary.
 * @type {Routes}
 */
export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'oauth/authorize', component: OAuthAuthorizeComponent },

  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'home/:project', component: HomeComponent, canActivate: [authGuard] },
  {
    path: CODE_ROUTE,
    component: CodeWorkspaceComponent,
    canActivate: [authGuard, codeWindowGuard],
    canDeactivate: [(code: CodeWorkspaceComponent) => code.canLeave()],
  },

  {
    path: EDITOR_ROUTE,
    component: Editor,
    canActivate: [authGuard],
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', component: NotFoundComponent },
];