/**
 * Calls back when a scene load has not finished in time, so a load that hangs
 * (a request or an engine promise that never settles) does not leave the
 * loading screen up for good.
 */
export class SceneLoadWatchdog {
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly timeoutMs: number,
    private readonly onTimeout: () => void,
  ) {}

  get armed(): boolean {
    return this.timer !== null;
  }

  arm(): void {
    this.disarm();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.onTimeout();
    }, this.timeoutMs);
  }

  disarm(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
