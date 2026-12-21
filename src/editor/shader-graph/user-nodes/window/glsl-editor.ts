import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, effect, inject, input, output, viewChild } from '@angular/core';
import { MonacoService } from 'src/code-editor/monaco.service';
import { GlslError } from '../user-node-check';

/** Marker source of the errors this editor shows. */
const MARKERS = 'user-node';

/**
 * Monaco on a piece of GLSL: the body of a user node. It reads `text` once,
 * tells each change, and marks the lines of `errors`.
 */
@Component({
  selector: 'editor-glsl-editor',
  template: '<div #host class="host"></div>',
  styles: [':host { display: block; min-height: 0; } .host { width: 100%; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlslEditor implements AfterViewInit, OnDestroy {
  private readonly monaco = inject(MonacoService);
  private readonly zone = inject(NgZone);
  /** A path of its own, for its Monaco model. */
  readonly path = input.required<string>();
  /** The text it starts with. */
  readonly text = input.required<string>();
  readonly errors = input<readonly GlslError[]>([]);
  readonly changed = output<string>();
  readonly save = output<void>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private editor: any = null;
  private model: any = null;
  private destroyed = false;

  constructor() {
    effect(() => this.mark(this.errors()));
  }

  ngAfterViewInit(): void {
    this.monaco.loadDependencies(() => {
      if (this.destroyed) return;
      this.editor = this.monaco.createScriptEditor(this.host().nativeElement, () => this.zone.run(() => this.save.emit()), () => undefined);
      this.model = this.monaco.createOrGetModel(this.path(), this.text(), 'frag');
      if (this.model.getValue() !== this.text()) this.model.setValue(this.text());
      this.editor.setModel(this.model);
      this.model.onDidChangeContent(() => this.zone.run(() => this.changed.emit(this.model.getValue())));
      this.mark(this.errors());
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.editor) this.monaco.disposeScriptEditor(this.editor);
    this.model?.dispose();
  }

  private mark(errors: readonly GlslError[]): void {
    if (!this.model) return;
    const monaco = (window as any).monaco;
    const lines = this.model.getLineCount();
    monaco.editor.setModelMarkers(this.model, MARKERS, errors.filter((e) => e.line > 0 && e.line <= lines).map((e) => ({
      severity: monaco.MarkerSeverity.Error,
      message: e.text,
      startLineNumber: e.line,
      endLineNumber: e.line,
      startColumn: 1,
      endColumn: this.model.getLineMaxColumn(e.line),
    })));
  }
}
