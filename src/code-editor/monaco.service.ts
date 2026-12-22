import { Injectable, inject, NgZone } from '@angular/core';
import { scoped } from '../i18n/i18n';
import { AppUrl } from 'src/app/app-url';
import { registerInspectorAttributeSnippets } from './inspector-attribute-snippets';

const tr = scoped('code_editor.monaco');

/**
 * @class MonacoService
 * @description Manages the initialization, configuration, and interaction with the Monaco Editor instance.
 * This service handles loading the Monaco editor, setting up language features (like GLSL support),
 * and providing methods to manage the editor's state, models, and markers.
 * @property {NgZone} ngZone - The Angular zone used to run operations within the Angular context.
 * @property {any} editorInstance - The active Monaco Editor instance.
 * @property {Map<string, any>} extraLibs - A map to hold handles for extra TypeScript libraries loaded.
 */
@Injectable({
  providedIn: 'root',
})
export class MonacoService {
  private ngZone = inject(NgZone);
  private editorInstance: any;

  private extraLibs: Map<string, any> = new Map();
  /** A revalidation of every script is already queued. */
  private revalidateQueued = false;
  private glslRegistered = false;
  /** Script models held by script windows, with how many hold each: the code workspace leaves those alone. */
  private retained = new Map<string, number>();

  // 🎯 Engine Preprocessor Directive Maps
  /**
   * @static
   * @readonly
   * @type {Record<string, string>}
   * @description Maps custom preprocessor directives (e.g., @INCLUDE_FOG_FUNC) to their corresponding source file paths.
   */
  private static readonly SHADER_FUNCTIONS: { [key: string]: string } = {
    '@INCLUDE_FOG_FUNC': 'ShaderSources.frag.fog',
    '@INCLUDE_LIGHT_FUNC': 'ShaderSources.frag.light',
    '@INCLUDE_UTIL_FUNC': 'ShaderSources.frag.functions',
    '@INCLUDE_REFLECTION_FUNC': 'ShaderSources.frag.reflections',
  };

  // 🎯 Core Native GLSL Built-in Function Signatures & Documentation Map
  /**
   * @static
   * @readonly
   * @type {Array<{label: string, insert: string, detail: string, desc: string}>}
   * @description A list of common GLSL built-in functions, including their signature, snippet insertion format, and documentation strings.
   */
  private static readonly NATIVE_GLSL_BUILTINS = [
    {
      label: 'radians',
      insert: 'radians(${1:degrees})',
      detail: 'float radians(float degrees)',
      desc: tr('glsl.radians'),
    },
    {
      label: 'degrees',
      insert: 'degrees(${1:radians})',
      detail: 'float degrees(float radians)',
      desc: tr('glsl.degrees'),
    },
    {
      label: 'sin',
      insert: 'sin(${1:x})',
      detail: 'float/vec sin(float/vec x)',
      desc: tr('glsl.sin'),
    },
    {
      label: 'cos',
      insert: 'cos(${1:x})',
      detail: 'float/vec cos(float/vec x)',
      desc: tr('glsl.cos'),
    },
    {
      label: 'tan',
      insert: 'tan(${1:x})',
      detail: 'float/vec tan(float/vec x)',
      desc: tr('glsl.tan'),
    },
    {
      label: 'pow',
      insert: 'pow(${1:x}, ${2:y})',
      detail: 'float pow(float x, float y)',
      desc: tr('glsl.pow_desc'),
    },
    {
      label: 'exp',
      insert: 'exp(${1:x})',
      detail: 'float exp(float x)',
      desc: tr('glsl.exp_desc'),
    },
    {
      label: 'log',
      insert: 'log(${1:x})',
      detail: 'float log(float x)',
      desc: tr('glsl.log_desc'),
    },
    {
      label: 'sqrt',
      insert: 'sqrt(${1:x})',
      detail: 'float sqrt(float x)',
      desc: tr('glsl.sqrt_desc'),
    },
    {
      label: 'abs',
      insert: 'abs(${1:x})',
      detail: 'float/vec abs(float/vec x)',
      desc: tr('glsl.abs_desc'),
    },
    {
      label: 'sign',
      insert: 'sign(${1:x})',
      detail: 'float sign(float x)',
      desc: tr('glsl.sign_desc'),
    },
    {
      label: 'floor',
      insert: 'floor(${1:x})',
      detail: 'float floor(float x)',
      desc: tr('glsl.floor_desc'),
    },
    {
      label: 'ceil',
      insert: 'ceil(${1:x})',
      detail: 'float ceil(float x)',
      desc: tr('glsl.ceil_desc'),
    },
    {
      label: 'mod',
      insert: 'mod(${1:x}, ${2:y})',
      detail: 'float mod(float x, float y)',
      desc: tr('glsl.min'),
    },
    {
      label: 'min',
      insert: 'min(${1:x}, ${2:y})',
      detail: 'float min(float x, float y)',
      desc: tr('glsl.max_desc'),
    },
    {
      label: 'max',
      insert: 'max(${1:x}, ${2:y})',
      detail: 'float max(float x, float y)',
      desc: tr('glsl.mix'),
    },
    {
      label: 'clamp',
      insert: 'clamp(${1:x}, ${2:minVal}, ${3:maxVal})',
      detail: 'vec/float clamp(val, min, max)',
      desc: tr('glsl.step_desc'),
    },
    {
      label: 'mix',
      insert: 'mix(${1:x}, ${2:y}, ${3:a})',
      detail: 'vec/float mix(vec x, vec y, vec/float a)',
      desc: tr('glsl.length'),
    },
    {
      label: 'step',
      insert: 'step(${1:edge}, ${2:x})',
      detail: 'float step(float edge, float x)',
      desc: tr('glsl.distance_desc'),
    },
    {
      label: 'smoothstep',
      insert: 'smoothstep(${1:edge0}, ${2:edge1}, ${3:x})',
      detail: 'float smoothstep(edge0, edge1, x)',
      desc: tr('glsl.cross'),
    },
    {
      label: 'length',
      insert: 'length(${1:x})',
      detail: 'float length(vec x)',
      desc: tr('glsl.normalize'),
    },
    {
      label: 'distance',
      insert: 'distance(${1:p0}, ${2:p1})',
      detail: 'float distance(vec p0, vec p1)',
      desc: tr('glsl.reflect_desc'),
    },
    {
      label: 'dot',
      insert: 'dot(${1:x}, ${2:y})',
      detail: 'float dot(vec x, vec y)',
      desc: tr('glsl.texture2d'),
    },
    {
      label: 'cross',
      insert: 'cross(${1:x}, ${2:y})',
      detail: 'vec3 cross(vec3 x, vec3 y)',
      desc: tr('glsl.builtin.cross.desc'),
    },
    {
      label: 'normalize',
      insert: 'normalize(${1:x})',
      detail: 'vec normalize(vec x)',
      desc: tr('glsl.builtin.normalize.desc'),
    },
    {
      label: 'reflect',
      insert: 'reflect(${1:I}, ${2:N})',
      detail: 'vec reflect(vec I, vec N)',
      desc: tr('glsl.builtin.reflect.desc'),
    },
    {
      label: 'refract',
      insert: 'refract(${1:I}, ${2:N}, ${3:eta})',
      detail: 'vec refract(vec I, vec N, float eta)',
      desc: tr('glsl.builtin.refract.desc'),
    },
    {
      label: 'texture2D',
      insert: 'texture2D(${1:sampler}, ${2:coord})',
      detail: 'vec4 texture2D(sampler2D sampler, vec2 coord)',
      desc: tr('glsl.builtin.texture2d.desc'),
    },
  ];

  /**
   * @method loadDependencies
   * @description Loads the Monaco Editor dependencies asynchronously by injecting the loader script into the document body.
   * @param {() => void} onReady - Callback function to execute once the editor and its dependencies are fully loaded.
   */
  public loadDependencies(onReady: () => void): void {
    if ((window as any).monaco) {
      onReady();
      return;
    }

    const loaderScript = document.createElement('script');
    loaderScript.type = 'text/javascript';
    loaderScript.src = AppUrl.to('assets/monaco/vs/loader.js');
    loaderScript.onload = () => {
      (window as any).require.config({ paths: { vs: AppUrl.to('assets/monaco/vs') } });
      this.ngZone.run(() => {
        (window as any).require(['vs/editor/editor.main'], () => {
          onReady();
        });
      });
    };
    document.body.appendChild(loaderScript);
  }

  /**
   * @method createEditor
   * @description Creates and configures a new Monaco Editor instance attached to the specified container element.
   * @param {HTMLElement} container - The DOM element where the editor should be rendered.
   * @param {() => void} onSave - Callback function executed when the save command (Ctrl+S) is triggered.
   * @param {(errors: number, warnings: number) => void} onMarkerChange - Callback function triggered whenever the editor's markers change, providing error and warning counts.
   * @returns {any} The created Monaco Editor instance.
   */
  public createEditor(
    container: HTMLElement,
    onSave: () => void,
    onMarkerChange: (errors: number, warnings: number) => void,
  ): any {
    this.editorInstance = this.newEditor(container, onSave, onMarkerChange, { minimap: true });
    return this.editorInstance;
  }

  /**
   * An editor of its own for one script window, beside the code workspace's.
   * Whoever asks for it disposes it.
   * @param container The element it fills.
   * @param onSave Called on Ctrl+S.
   * @param onMarkerChange Called with the counts of errors and warnings of its model.
   * @returns The Monaco editor.
   */
  public createScriptEditor(
    container: HTMLElement,
    onSave: () => void,
    onMarkerChange: (errors: number, warnings: number) => void,
  ): any {
    return this.newEditor(container, onSave, onMarkerChange, { minimap: false });
  }

  /**
   * Closes an editor made by createScriptEditor.
   * @param editor The editor.
   */
  public disposeScriptEditor(editor: any): void {
    editor.setModel(null);
    editor.dispose();
  }

  private newEditor(
    container: HTMLElement,
    onSave: () => void,
    onMarkerChange: (errors: number, warnings: number) => void,
    options: { minimap: boolean },
  ): any {
    const monaco = (window as any).monaco;

    if (!this.glslRegistered) {
      this.registerGlslLanguageFeatures(monaco);
      registerInspectorAttributeSnippets(monaco);
      this.glslRegistered = true;
    }

    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      // Monaco's enum stops at ES2020 (ES2022 is undefined, which falls back to ES5
      // and its library): ESNext, with the libraries named, as the scripts are compiled.
      target: monaco.languages.typescript.ScriptTarget.ESNext,
      lib: ['esnext', 'dom', 'dom.iterable'],
      module: monaco.languages.typescript.ModuleKind.ESNext,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      allowNonTsExtensions: true,
      noEmit: true,
      strict: true,
      noImplicitAny: true,
      allowJs: true,
      checkJs: true,
    });
    // Every script in the worker, not only the one being checked: imports between scripts resolve.
    monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true);

    const computedStyle = window.getComputedStyle(container);
    const background =
      computedStyle.getPropertyValue('--global-background-color').trim() ||
      '#0f111a';
    const foreground =
      computedStyle.getPropertyValue('--editor-panel-color').trim() ||
      '#a6accd';
    const accent =
      computedStyle.getPropertyValue('--editor-panel-H-color').trim() ||
      '#82aaff';
    const selection =
      computedStyle
        .getPropertyValue('--editor-icon-button-hover-background')
        .trim() || '#292d39';

    monaco.editor.defineTheme('omega-dynamic-theme', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', foreground: foreground.replace('#', '') },
        {
          token: 'keyword',
          foreground: accent.replace('#', ''),
          fontStyle: 'bold',
        },
        { token: 'identifier', foreground: foreground.replace('#', '') },
        {
          token: 'preprocessor.omega',
          foreground: accent.replace('#', ''),
          fontStyle: 'bold',
        },
      ],
      colors: {
        'editor.background': background,
        'editor.foreground': foreground,
        'editor.lineHighlightBackground': '#22242d',
        'editorLineNumber.foreground': '#4e5579',
        'editorLineNumber.activeForeground': accent,
        'editor.selectionBackground': selection,
        'editor.inactiveSelectionBackground': selection,
        'scrollbarSlider.background': '#292d39',
        'scrollbarSlider.hoverBackground': '#717cb4',
        'scrollbarSlider.activeBackground': accent,
      },
    });

    const editor = monaco.editor.create(container, {
      theme: 'omega-dynamic-theme',
      automaticLayout: true,
      minimap: { enabled: options.minimap },
      fontSize: 14,
      fontFamily: tr('label.font_family'),
    });

    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
      () => {
        onSave();
      },
    );

    const markers = monaco.editor.onDidChangeMarkers(() => {
      const currentModel = editor.getModel();
      if (!currentModel) return;

      const markers = monaco.editor.getModelMarkers({
        resource: currentModel.uri,
      });
      const errors = markers.filter(
        (m: any) => m.severity === monaco.MarkerSeverity.Error,
      ).length;
      const warnings = markers.filter(
        (m: any) => m.severity === monaco.MarkerSeverity.Warning,
      ).length;
      onMarkerChange(errors, warnings);
    });
    editor.onDidDispose(() => markers.dispose());

    return editor;
  }

  /**
   * @method registerGlslLanguageFeatures
   * @description Registers custom language features for GLSL within Monaco, including custom tokenization and completion providers for GLSL built-ins and preprocessor directives.
   * @param {any} monaco - The global Monaco object.
   */
  private registerGlslLanguageFeatures(monaco: any): void {
    if (
      monaco.languages.getLanguages().some((lang: any) => lang.id === 'glsl')
    ) {
      return;
    }

    monaco.languages.register({ id: 'glsl' });

    monaco.languages.setMonarchTokensProvider('glsl', {
      keywords: [
        'attribute',
        'const',
        'uniform',
        'varying',
        'break',
        'continue',
        'do',
        'for',
        'while',
        'if',
        'else',
        'in',
        'out',
        'inout',
        'float',
        'int',
        'void',
        'bool',
        'true',
        'false',
        'lowp',
        'mediump',
        'highp',
        'precision',
        'invariant',
        'discard',
        'return',
        'mat2',
        'mat3',
        'mat4',
        'vec2',
        'vec3',
        'vec4',
        'ivec2',
        'ivec3',
        'ivec4',
        'bvec2',
        'bvec3',
        'bvec4',
        'sampler2D',
        'samplerCube',
        'struct',
      ],
      tokenizer: {
        root: [
          [
            /[a-zA-Z_]\w*/,
            {
              cases: {
                '@keywords': 'keyword',
                '@default': 'identifier',
              },
            },
          ],
          [/@[A-Z_]+/, 'preprocessor.omega'],
          [/\/\/.*/, 'comment'],
          [/\/\*/, 'comment', '@comment'],
          [/[{}()\[\]]/, '@brackets'],
          [/[0-9]+/, 'number'],
        ],
        comment: [
          [/[^\/*]+/, 'comment'],
          [/\*\//, 'comment', '@pop'],
          [/[\/*]/, 'comment'],
        ],
      },
    });

    // Register combined provider for custom preprocessor tags and built-in native functions
    monaco.languages.registerCompletionItemProvider('glsl', {
      /**
       * @param {any} model - The current Monaco model.
       * @param {any} position - The current cursor position.
       * @returns {{suggestions: Array<any>}} An object containing the completion suggestions.
       */
      provideCompletionItems: (model: any, position: any) => {
        const textUntilPosition = model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });

        // 🎯 Path A: If typing a preprocessor trigger symbol, offer macro injection tokens
        if (textUntilPosition.trim().endsWith('@')) {
          const directiveSuggestions = Object.entries(
            MonacoService.SHADER_FUNCTIONS,
          ).map(([token, fileUri]) => ({
            label: token,
            kind: monaco.languages.CompletionItemKind.Interface,
            insertText: token,
            detail: `↳ Module Link: ${fileUri}`,
            range: {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: position.column - 1, // Replaces typed '@' cleanly
              endColumn: position.column,
            },
          }));
          return { suggestions: directiveSuggestions };
        }

        // 🎯 Path B: Default code completion context, populate standard mathematical GLSL functions
        const glslSuggestions = MonacoService.NATIVE_GLSL_BUILTINS.map(
          (func) => ({
            label: func.label,
            kind: monaco.languages.CompletionItemKind.Function,
            // Snippet string format enabling quick Tab navigation parameter skips inside Monaco
            insertText: func.insert,
            insertTextRules:
              monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: func.detail,
            documentation: func.desc,
            range: {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn:
                position.column -
                (textUntilPosition.match(/\w+$/)?.[0]?.length || 0),
              endColumn: position.column,
            },
          }),
        );

        return { suggestions: glslSuggestions };
      },
    });
  }

  /**
   * @method setModel
   * @description Sets the content model for the currently active editor instance.
   * @param {any} model - The Monaco Model object to set.
   */
  public setModel(model: any): void {
    if (this.editorInstance) this.editorInstance.setModel(model);
  }

  /**
   * @method getModelValue
   * @description Retrieves the current text content from the active editor model.
   * @returns {string} The content of the editor.
   */
  public getModelValue(): string {
    return this.editorInstance?.getModel()?.getValue() || '';
  }

  /**
   * @method clearAllModelMarkers
   * @description Clears all diagnostic markers (errors/warnings) from a specific file model.
   * @param {string} source - The source identifier of the model.
   */
  public clearAllModelMarkers(source: string): void {
    const monaco = (window as any).monaco;
    const currentModel = this.editorInstance?.getModel();
    if (monaco && currentModel)
      monaco.editor.setModelMarkers(currentModel, source, []);
  }

  /**
   * @method setModelMarkers
   * @description Sets or updates the diagnostic markers (errors/warnings) for a specific file model.
   * @param {string} source - The source identifier of the model.
   * @param {any[]} errorMarkers - An array of marker objects to apply.
   */
  public setModelMarkers(source: string, errorMarkers: any[]): void {
    const monaco = (window as any).monaco;
    const currentModel = this.editorInstance?.getModel();
    if (monaco && currentModel)
      monaco.editor.setModelMarkers(currentModel, source, errorMarkers);
  }

  /**
   * @method createOrGetModel
   * @description Creates a new Monaco model for a given path/content if it doesn't exist, or retrieves the existing one.
   * Automatically determines the language ID based on the file extension or provided language hint.
   * @param {string} path - The file path.
   * @param {string} content - The initial content of the file.
   * @param {string} language - The language hint (e.g., 'ts', 'frag').
   * @returns {any} The Monaco Model object.
   */
  public createOrGetModel(
    path: string,
    content: string,
    language: string,
  ): any {
    const monaco = (window as any).monaco;
    const fileUri = monaco.Uri.parse(`file:///${path}`);
    let targetModel = monaco.editor.getModel(fileUri);

    if (!targetModel) {
      let langMapping = language?.toLowerCase();

      if (
        path.endsWith('.frag') ||
        path.endsWith('.vert') ||
        langMapping === 'frag' ||
        langMapping === 'vert'
      ) {
        langMapping = 'glsl';
      } else if (
        langMapping === 'ts' ||
        langMapping === 'typescript' ||
        !langMapping
      ) {
        langMapping = 'typescript';
      } else {
        langMapping = 'javascript';
      }

      targetModel = monaco.editor.createModel(content, langMapping, fileUri);
      if (langMapping === 'typescript' || langMapping === 'javascript') this.revalidateScripts();
    }
    return targetModel;
  }

  /**
   * Checks every script again, once, after the current batch of model changes.
   * Monaco checks a model when it is created and when it changes, never when a
   * file it imports appears or goes, so an importer kept "Cannot find module".
   * Eager model sync puts every script in the TypeScript worker; without it the
   * worker only had the file being checked and no import between scripts resolved.
   */
  public revalidateScripts(): void {
    if (this.revalidateQueued) return;
    this.revalidateQueued = true;
    queueMicrotask(() => {
      this.revalidateQueued = false;
      const defaults = (window as any).monaco?.languages.typescript.typescriptDefaults;
      defaults?.setEagerModelSync(true);
      // Setting the same options fires onDidChange, which makes Monaco check every model again.
      defaults?.setDiagnosticsOptions(defaults.getDiagnosticsOptions());
    });
  }

  /**
   * @method updateIntelliSenseDefinitions
   * @description Adds an extra library definition to the TypeScript language service for enhanced IntelliSense in a specific file.
   * @param {string} filePath - The path of the file where the library should be available.
   * @param {string} declarationContent - The content containing the type declarations (e.g., ambient declarations).
   */
  public updateIntelliSenseDefinitions(
    filePath: string,
    declarationContent: string,
  ): void {
    const monaco = (window as any).monaco;
    if (!monaco) return;

    if (this.extraLibs.has(filePath)) {
      this.extraLibs.get(filePath).dispose();
      this.extraLibs.delete(filePath);
    }

    const libHandle =
      monaco.languages.typescript.typescriptDefaults.addExtraLib(
        declarationContent,
        filePath,
      );
    this.extraLibs.set(filePath, libHandle);
  }

  /**
   * @method setMarkersFor
   * @description Sets the diagnostic markers for a specific file model using its path.
   * @param {string} path - The file path.
   * @param {string} source - The source identifier.
   * @param {any[]} markers - The array of markers to apply.
   */
  public setMarkersFor(path: string, source: string, markers: any[]): void {
    const monaco = (window as any).monaco;
    const model = monaco?.editor.getModel(monaco.Uri.parse(`file:///${path}`));
    if (model) monaco.editor.setModelMarkers(model, source, markers);
  }

  /**
   * @method disposeModel
   * @description Disposes the Monaco model associated with a given file path, removing it from the editor view.
   * @param {string} path - The file path of the model to dispose.
   */
  public disposeModel(path: string): void {
    if (this.retained.has(path)) return;
    const monaco = (window as any).monaco;
    const model = monaco?.editor.getModel(monaco.Uri.parse(`file:///${path}`));
    if (!model) return;
    model.dispose();
    this.revalidateScripts();
  }

  /**
   * A script model a script window holds: made when missing, kept until the last holder lets it go.
   * @param path The script's path (Scripts/...).
   * @param content Its text, used when the model is made.
   * @returns The model.
   */
  public retainModel(path: string, content: string): any {
    this.retained.set(path, (this.retained.get(path) ?? 0) + 1);
    return this.createOrGetModel(path, content, 'typescript');
  }

  /**
   * Lets go of a model taken with retainModel. The last holder disposes it,
   * unless the code workspace is open: it disposes its models when it closes.
   * @param path The script's path (Scripts/...).
   */
  public releaseModel(path: string): void {
    const count = (this.retained.get(path) ?? 0) - 1;
    if (count > 0) {
      this.retained.set(path, count);
      return;
    }
    this.retained.delete(path);
    if (!this.editorInstance) this.disposeModel(path);
  }

  /**
   * @method typeErrors
   * @description Asynchronously retrieves TypeScript diagnostic errors (both syntactic and semantic) for a list of file paths.
   * @param {string[]} paths - An array of file paths to check.
   * @returns {Promise<{ path: string; line: number; column: number; text: string }[]>} A promise resolving to an array of error objects.
   */
  public async typeErrors(paths: string[]): Promise<{ path: string; line: number; column: number; text: string }[]> {
    const monaco = (window as any).monaco;
    const uris = paths.map((p) => monaco.Uri.parse(`file:///${p}`)).filter((u: any) => monaco.editor.getModel(u));
    if (uris.length === 0) return [];
    const getWorker = await monaco.languages.typescript.getTypeScriptWorker();
    const worker = await getWorker(...uris);
    const errors: { path: string; line: number; column: number; text: string }[] = [];
    for (const uri of uris) {
      const model = monaco.editor.getModel(uri);
      const diagnostics = [
        ...(await worker.getSyntacticDiagnostics(uri.toString())),
        ...(await worker.getSemanticDiagnostics(uri.toString())),
      ];
      for (const d of diagnostics) {
        if (d.category !== 1) continue; // ts.DiagnosticCategory.Error
        const pos = model.getPositionAt(d.start ?? 0);
        errors.push({ path: uri.path.slice(1), line: pos.lineNumber, column: pos.column, text: MonacoService.flattenMessage(d.messageText) });
      }
    }
    return errors;
  }

  /**
   * @method isEditorReady
   * @description Checks if the Monaco Editor instance has been successfully initialized.
   * @returns {boolean} True if the editor is ready, false otherwise.
   */
  public isEditorReady(): boolean {
    return !!this.editorInstance;
  }

  /**
   * @method disposeEditor
   * @description Disposes the code workspace's editor.
   */
  public disposeEditor(): void {
    // The typings stay: script windows may still use them, and they are replaced by path.
    if (this.editorInstance) {
      this.editorInstance.dispose();
      this.editorInstance = null;
    }
  }

  /**
   * @description Recursively flattens a complex diagnostic message object into a single, readable string.
   * @param {any} message - The message object from the TypeScript worker.
   * @returns {string} The flattened message string.
   */
  private static flattenMessage(message: any): string {
    if (typeof message === 'string') return message;
    const next = (message?.next ?? []).map(MonacoService.flattenMessage).join(' ');
    return [message?.messageText, next].filter(Boolean).join(' ');
  }
}

