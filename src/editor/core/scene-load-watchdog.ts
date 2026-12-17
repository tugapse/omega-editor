/**
 * Calls back when a scene load has not finished in time, so a load that hangs
 * (a request or an engine promise that never settles) does not leave the
 * loading screen up for good.
 */
export class SceneLoadWatchdog {
  private timer: ReturnType<typeof setTimeout> | null = null;

  /**
   * Creates an instance of SceneLoadWatchdog.
   * @param timeoutMs The duration in milliseconds after which the timeout callback will be invoked.
   * @param onTimeout The callback function to execute when the timeout is reached.
   */
  constructor(
    private readonly timeoutMs: number,
    private readonly onTimeout: () => void,
  ) {}

  /**
   * Checks if the watchdog is currently armed (i.e., a timer is set).
   * @returns True if the timer is active, false otherwise.
   */
  get armed(): boolean {
    return this.timer !== null;
  }

  /**
   * Starts the watchdog timer. If a timer is already running, it is cleared first.
   */
  arm(): void {
    this.disarm();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.onTimeout();
    }, this.timeoutMs);
  }

  /**
   * Stops the watchdog timer if it is currently running.
   */
  disarm(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}