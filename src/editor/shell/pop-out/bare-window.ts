import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector } from '@angular/core';
import { POP_OUT_BAR_HEIGHT, PopOutBar } from './pop-out-bar';

const MINIMIZED_WIDTH = 320;
/** Taller than this over the bar, the user made the window bigger by hand. */
const SLACK = 40;

/** The title bar put in a window without buttons of its own, and its minimizing. */
export class BareWindow {
  private readonly bar: ComponentRef<PopOutBar>;
  private restoreTo: { width: number; height: number } | null = null;

  constructor(
    private readonly page: Window,
    place: HTMLElement,
    app: ApplicationRef,
    environmentInjector: EnvironmentInjector,
    about: { title: string; icon: string },
    maximize: () => void,
  ) {
    this.bar = createComponent(PopOutBar, { environmentInjector });
    this.bar.setInput('title', about.title);
    this.bar.setInput('icon', about.icon);
    this.bar.instance.minimize.subscribe(() => this.toggle());
    this.bar.instance.maximize.subscribe(maximize);
    app.attachView(this.bar.hostView);
    place.prepend(this.bar.location.nativeElement);
    page.addEventListener('resize', this.onResize);
  }

  destroy(): void {
    this.page.removeEventListener('resize', this.onResize);
    clearTimeout(this.settling);
    this.bar.destroy();
  }

  /** Down to its title bar, or back to the size it had. */
  private toggle(): void {
    const { page, restoreTo } = this;
    if (restoreTo) {
      this.setRestore(null);
      page.resizeTo(restoreTo.width, restoreTo.height);
      return;
    }
    this.setRestore({ width: page.outerWidth, height: page.outerHeight });
    page.resizeTo(MINIMIZED_WIDTH, page.outerHeight - page.innerHeight + POP_OUT_BAR_HEIGHT);
  }

  private setRestore(size: { width: number; height: number } | null): void {
    this.restoreTo = size;
    this.bar.setInput('minimized', !!size);
    this.bar.changeDetectorRef.detectChanges();
  }

  private readonly onResize = (): void => {
    if (this.restoreTo) this.settle();
  };

  /** The resize to the bar comes in steps: what counts is where it stops. */
  private settling?: ReturnType<typeof setTimeout>;
  private settle(): void {
    clearTimeout(this.settling);
    this.settling = setTimeout(() => {
      if (this.restoreTo && this.page.innerHeight > POP_OUT_BAR_HEIGHT + SLACK) this.setRestore(null);
    }, 300);
  }
}
