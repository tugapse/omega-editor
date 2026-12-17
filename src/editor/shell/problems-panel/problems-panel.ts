import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { EngineLogger } from "src/engine/engine-logger";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.problems_panel');

/**
 * @interface LogEntry
 * @description Defines the structure for a single log entry.
 */
interface LogEntry {
  /** The severity level of the log (e.g., 'error', 'warn', 'info'). */
  level: string;
  /** The detailed message content of the log. */
  message: string;
  /** The time the log was recorded, represented as a timestamp. */
  timestamp: number;
}

/**
 * @component OmegaLoggerPanelComponent
 * @description A component responsible for displaying and managing the application's log output.
 * It polls the EngineLogger for updates and allows filtering and interaction with the logs.
 * @event OnInit Called when the component is initialized.
 * @event OnDestroy Called when the component is destroyed, ensuring the polling interval is cleared.
 */
@Component({
  selector: "editor-problems-panel",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./problems-panel.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./problems-panel.scss"],
})
export class OmegaLoggerPanelComponent implements OnInit, OnDestroy {
  protected readonly tr = tr;

  /** Array holding all the log entries retrieved from the logger. */
  public logs: LogEntry[] = [];
  /** The currently selected log level for filtering ('all', 'error', etc.). */
  public selectedLevel: string = "all";
  /** A set tracking the indices of log entries that are currently expanded. */
  public expandedIndices = new Set<number>();
  /** The interval object used for periodic log refreshing. */
  private pollInterval: any;

  /**
   * @constructor
   * @param cdr ChangeDetectorRef Used to manually trigger change detection when logs are updated.
   */
  constructor(private cdr: ChangeDetectorRef) {}

  /**
   * @method ngOnInit
   * @description Initializes the component by fetching the initial set of logs and starting the periodic log polling mechanism.
   */
  ngOnInit() {
    this.refreshLogs();
    this.pollInterval = setInterval(() => {
      this.refreshLogs();
    }, 250);
  }

  /**
   * @method ngOnDestroy
   * @description Cleans up resources by stopping the interval timer when the component is removed from the DOM.
   */
  ngOnDestroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  /**
   * @method refreshLogs
   * @description Fetches the current logs from EngineLogger. If the count has changed, it updates the component's log array and marks for change detection.
   */
  private refreshLogs() {
    const currentLogs = EngineLogger.getLogs();
    if (currentLogs.length !== this.logs.length) {
      this.logs = [...currentLogs];
      this.cdr.markForCheck();
    }
  }

  /**
   * @property filteredLogs
   * @description A getter that returns the logs array, filtered based on the currently selected log level.
   * @returns {LogEntry[]} The array of logs matching the selected filter.
   */
  public get filteredLogs() {
    if (this.selectedLevel === "all") {
      return this.logs;
    }
    return this.logs.filter((log) => log.level === this.selectedLevel);
  }

  /**
   * @method clearLogs
   * @description Clears all logs from the logger and resets the component's internal log state and expansion tracking.
   */
  public clearLogs() {
    EngineLogger.clear();
    this.logs = [];
    this.expandedIndices.clear();
  }

  /**
   * @method toggleExpand
   * @description Toggles the expanded state for a specific log entry index.
   * @param index The index of the log entry to toggle.
   */
  public toggleExpand(index: number) {
    if (this.expandedIndices.has(index)) {
      this.expandedIndices.delete(index);
    } else {
      this.expandedIndices.add(index);
    }
  }

  /**
   * @method hasStackTrace
   * @description Checks if a given log message contains a stack trace pattern.
   * @param message The log message string to inspect.
   * @returns {boolean} True if the message contains the stack trace indicator, false otherwise.
   */
  public hasStackTrace(message: string): boolean {
    return message.includes("\n    at ");
  }

  /**
   * @method getLogSummary
   * @description Extracts the summary part of a log message, stopping before the stack trace begins.
   * @param message The full log message string.
   * @returns {string} The summary portion of the message, or the original message if no stack trace is found.
   */
  public getLogSummary(message: string): string {
    const splitIdx = message.indexOf("\n    at ");
    return splitIdx === -1 ? message : message.substring(0, splitIdx);
  }

  /**
   * @method getStackTrace
   * @description Extracts the full stack trace portion from a log message.
   * @param message The full log message string.
   * @returns {string} The stack trace string, or an empty string if no stack trace is found.
   */
  public getStackTrace(message: string): string {
    const splitIdx = message.indexOf("\n    at ");
    return splitIdx === -1 ? "" : message.substring(splitIdx + 1);
  }
}