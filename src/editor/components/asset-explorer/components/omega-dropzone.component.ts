import {
  Component,
  output,
  signal,
  HostListener,
  viewChild,
  ElementRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.omega_dropzone');

/**
 * @description Component responsible for providing a drag-and-drop zone interface
 * for users to upload assets into the editor. It supports both drag-and-drop
 * events and file selection via a hidden input element.
 */
@Component({
  selector: 'omega-dropzone',
  standalone: true,
  imports: [],
  template: `
    <div class="dropzone-container" (click)="triggerFilePicker()">
      <input
        #fileInput
        type="file"
        multiple
        style="display: none;"
        (change)="onFileSelected($event)"
      />

      <div class="dropzone-content-wrapper">
        <ng-content>
          <div class="default-placeholder">
            <span class="upload-icon">📥</span>
            <p class="primary-text">
              {{ tr('label.drag_files_here') }} <span class="highlight">{{ tr('label.browse') }}</span>
            </p>
            <p class="secondary-text">{{ tr('info.supports_assets') }}</p>
          </div>
        </ng-content>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    .dropzone-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 140px;
      background-color: var(--editor-panel-background-50);
      border: 1px dashed var(--editor-panel-text-input-border);
      border-radius: 4px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      user-select: none;
      box-sizing: border-box;

      &:hover {
        border-color: var(--editor-panel-H-color);
        background-color: var(--editor-panel-background-10);
      }
    }

    /* Activated state triggered on drag hover over layout */
    :host.is-dragging .dropzone-container {
      border-color: var(--editor-panel-H-color);
      background-color: var(--editor-panel-text-input-background);
      box-shadow:
        var(--editor-focus-shadow),
        inset 0 0 8px rgba(130, 170, 255, 0.1);
      transform: scale(0.995);
    }

    .dropzone-content-wrapper {
      text-align: center;
      pointer-events: none; /* Prevents nested element mouse drag event calculation jitter */
      width: 100%;
    }

    .default-placeholder {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      .upload-icon {
        // font-size: 1.75rem;
        color: var(--editor-icon-button-color);
        opacity: 0.8;
      }

      .primary-text {
        // font-size: 0.85rem;
        color: var(--editor-panel-color);
        margin: 0;

        .highlight {
          color: var(--editor-panel-H-color);
          font-weight: 500;
        }
      }

      .secondary-text {
        // font-size: 0.75rem;
        color: var(--editor-placeholder-icon-color);
        margin: 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[class.is-dragging]': 'isDragging()',
    class: 'omega-dropzone-block',
  },
})
export class OmegaDropzoneComponent {
  protected readonly tr = tr;

  /**
   * @description Emits an array of File objects when files are successfully dropped or selected.
   * @event filesDropped
   * @param files The array of File objects.
   */
  filesDropped = output<File[]>();

  /**
   * @description Reactive signal tracking whether the dropzone is currently being dragged over.
   */
  readonly isDragging = signal<boolean>(false);

  /**
   * @description ViewChild reference to the hidden HTML input element used for file browsing.
   */
  private fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  /**
   * @description Handles the dragover event on the dropzone. Prevents default behavior
   * and sets the dragging state to true.
   * @param event The DragEvent object.
   */
  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  /**
   * @description Handles the dragleave event on the dropzone. Prevents default behavior
   * and sets the dragging state to false.
   * @param event The DragEvent object.
   */
  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  /**
   * @description Handles the drop event on the dropzone. Prevents default behavior,
   * sets the dragging state to false, and emits the list of dropped files.
   * @param event The DragEvent object.
   */
  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.emitFileList(files);
    }
  }

  /**
   * @description Programmatically triggers the hidden file input element to open the file picker dialog.
   */
  triggerFilePicker() {
    this.fileInput()?.nativeElement.click();
  }

  /**
   * @description Handles the change event from the file input element when files are selected via browsing.
   * @param event The Event object from the file input.
   */
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.emitFileList(input.files);
      input.value = ''; // Reset pointer pool stream
    }
  }

  /**
   * @description Converts a FileList object into a standard array of File objects and emits it.
   * @param fileList The FileList received from the drop or selection event.
   * @returns void
   */
  private emitFileList(fileList: FileList) {
    const filesArray = Array.from(fileList);
    this.filesDropped.emit(filesArray);
  }
}