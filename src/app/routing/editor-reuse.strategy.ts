import { ComponentRef, inject, Injectable, Injector } from '@angular/core';
import {
  ActivatedRouteSnapshot, BaseRouteReuseStrategy, destroyDetachedRouteHandle, DetachedRouteHandle, NavigationEnd, Router, UrlTree,
} from '@angular/router';

export const EDITOR_ROUTE = 'editor/:project/:scene';
export const CODE_ROUTE = 'code/:project';

/** A page told that it leaves the screen without being destroyed. */
export interface Parkable {
  onParked(): void;
}

/** The scene editor left for the code editor, as it was. */
interface ParkedEditor {
  project: string;
  scene: string;
  handle: DetachedRouteHandle;
}

/**
 * Keeps the scene editor alive while its project's code editor is open: coming
 * back shows the same scene, with its unsaved changes. Going anywhere else
 * destroys it as usual.
 */
@Injectable({ providedIn: 'root' })
export class EditorReuseStrategy extends BaseRouteReuseStrategy {
  private readonly injector = inject(Injector);
  private parked: ParkedEditor | null = null;
  private following = false;

  /** The scene to go back to from a project's code editor, if its editor is waiting. */
  sceneOf(project: string): string | null {
    return this.parked?.project === project ? this.parked.scene : null;
  }

  override shouldDetach(route: ActivatedRouteSnapshot): boolean {
    if (route.routeConfig?.path !== EDITOR_ROUTE) return false;
    return EditorReuseStrategy.codeProjectOf(this.router.currentNavigation()?.finalUrl) === route.paramMap.get('project');
  }

  override store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    // The router stores null once the editor is back on screen.
    this.parked = handle && { project: route.paramMap.get('project')!, scene: route.paramMap.get('scene')!, handle };
    if (!handle) return;
    (handle as { componentRef?: ComponentRef<Partial<Parkable>> }).componentRef?.instance.onParked?.();
    this.follow();
  }

  override shouldAttach(route: ActivatedRouteSnapshot): boolean {
    return !!this.parked && route.routeConfig?.path === EDITOR_ROUTE
      && route.paramMap.get('project') === this.parked.project && route.paramMap.get('scene') === this.parked.scene;
  }

  override retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    return this.shouldAttach(route) ? this.parked!.handle : null;
  }

  /** The project whose code editor a URL opens. */
  static codeProjectOf(url: UrlTree | undefined): string | null {
    const segments = url?.root.children['primary']?.segments ?? [];
    return segments.length === 2 && segments[0].path === 'code' ? segments[1].path : null;
  }

  /** The router asks for this strategy as it is made, so it is looked up later. */
  private get router(): Router {
    return this.injector.get(Router);
  }

  /** Destroys the parked editor when the user goes elsewhere. */
  private follow(): void {
    if (this.following) return;
    this.following = true;
    this.router.events.subscribe((event) => {
      if (!(event instanceof NavigationEnd) || !this.parked) return;
      const project = EditorReuseStrategy.codeProjectOf(this.router.parseUrl(event.urlAfterRedirects));
      if (project === this.parked.project) return;
      const { handle } = this.parked;
      this.parked = null;
      destroyDetachedRouteHandle(handle);
    });
  }
}
