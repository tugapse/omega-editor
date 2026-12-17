/**
 * @fileoverview Provides a singleton logging utility for the engine.
 * This class manages internal log storage, allowing developers to record
 * messages at different levels (debug, error) and retrieve them later.
 */
export class EngineLogger {
  private static instance: EngineLogger;
  private logs: Array<{ level: string; message: string; timestamp: number }> =
    [];
  private maxLogs = 1000;

  private constructor() {}

  /**
   * Retrieves the singleton instance of the EngineLogger.
   * @returns {EngineLogger} The singleton logger instance.
   */
  private static getInstance(): EngineLogger {
    if (!EngineLogger.instance) {
      EngineLogger.instance = new EngineLogger();
    }
    return EngineLogger.instance;
  }

  /**
   * Sanitizes a stack trace string by removing parenthetical content (like file paths or URLs).
   * @param {string} [stack] The stack trace string to sanitize.
   * @returns {string} The sanitized stack trace.
   */
  private static sanitizeStack(stack?: string): string {
    if (!stack) return "";
    return stack
      .split("\n")
      .map((line) => {
        // Removes anything inside parentheses like (fabio/Code/omega-editor/...) or URLs
        return line.replace(/\s*\([^)]+\)/g, "").trim();
      })
      .join("\n");
  }
  /**
   * Logs a message at the standard level, storing it internally and outputting to console.
   * @param {string} message The primary log message.
   * @param {...unknown[]} optionalParams Additional parameters to include in the log.
   */
  public static log(message: string, ...optionalParams: unknown[]): void {
    const instance = EngineLogger.getInstance();
    instance.store("log", message, optionalParams);
    console.log(message, ...optionalParams);
  }

  /**
   * Logs a message at the debug level, storing it internally and outputting to console.
   * @param {string} message The primary debug message.
   * @param {...unknown[]} optionalParams Additional parameters to include in the log.
   */
  public static debug(message: string, ...optionalParams: unknown[]): void {
    const instance = EngineLogger.getInstance();
    instance.store("debug", message, optionalParams);
    console.debug(message, ...optionalParams);
  }

  /**
   * Logs a message at the error level, storing it internally and outputting to console.
   * @param {string} message The primary error message.
   * @param {...unknown[]} optionalParams Additional parameters to include in the log.
   */
  public static error(message: string, ...optionalParams: unknown[]): void {
    const instance = EngineLogger.getInstance();
    instance.store("error", message, optionalParams);
    console.error(message, ...optionalParams);
  }

  /**
   * Stores the log entry internally, formatting parameters appropriately (e.g., handling Errors).
   * @param {string} level The severity level of the log (e.g., "log", "debug", "error").
   * @param {string} message The main message content.
   * @param {unknown[]} params An array of parameters associated with the message.
   * @private
   */
  private store(level: string, message: string, params: unknown[]): void {
    const formattedParams = params.map((arg) => {
      if (arg instanceof Error) {
        return `${arg.message}\n${EngineLogger.sanitizeStack(arg.stack)}`;
      }
      if (typeof arg === "string" && arg.includes("at ")) {
        // If a raw stack string was passed directly
        return EngineLogger.sanitizeStack(arg);
      }
      return typeof arg === "object" ? JSON.stringify(arg) : String(arg);
    });

    this.logs.push({
      level,
      message: [message, ...formattedParams].join(" "),
      timestamp: Date.now(),
    });

    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
  }

  /**
   * Retrieves a copy of all currently stored log entries.
   * @returns {Array<{level: string; message: string; timestamp: number}>} An array containing all stored logs.
   */
  public static getLogs() {
    return EngineLogger.getInstance().logs;
  }

  /**
   * Clears all stored log entries from the logger instance.
   */
  public static clear() {
    EngineLogger.getInstance().logs = [];
  }
}