import { Injectable, inject, NgZone } from '@angular/core';
import { appUrl } from 'src/app/app-url';
import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.monaco');

@Injectable({
  providedIn: 'root',
})
export class MonacoService {
  private ngZone = inject(NgZone);
  private editorInstance: any;

  private extraLibs: Map<string, any> = new Map();

  // 🎯 Engine Preprocessor Directive Maps
  private static readonly SHADER_FUNCTIONS: { [key: string]: string } = {
    '@INCLUDE_FOG_FUNC': 'ShaderSources.frag.fog',
    '@INCLUDE_LIGHT_FUNC': 'ShaderSources.frag.light',
    '@INCLUDE_UTIL_FUNC': 'ShaderSources.frag.functions',
  };

  // 🎯 Core Native GLSL Built-in Function Signatures & Documentation Map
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

  public loadDependencies(onReady: () => void): void {
    if ((window as any).monaco) {
      onReady();
      return;
    }

    const loaderScript = document.createElement('script');
    loaderScript.type = 'text/javascript';
    loaderScript.src = appUrl('assets/monaco/vs/loader.js');
    loaderScript.onload = () => {
      (window as any).require.config({ paths: { vs: appUrl('assets/monaco/vs') } });
      this.ngZone.run(() => {
        (window as any).require(['vs/editor/editor.main'], () => {
          onReady();
        });
      });
    };
    document.body.appendChild(loaderScript);
  }

  public createEditor(
    container: HTMLElement,
    onSave: () => void,
    onMarkerChange: (errors: number, warnings: number) => void,
  ): any {
    const monaco = (window as any).monaco;

    this.registerGlslLanguageFeatures(monaco);

    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2022,
      module: monaco.languages.typescript.ModuleKind.ESNext,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      allowNonTsExtensions: true,
      noEmit: true,
      strict: true,
      noImplicitAny: true,
      allowJs: true,
      checkJs: true,
    });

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

    this.editorInstance = monaco.editor.create(container, {
      theme: 'omega-dynamic-theme',
      automaticLayout: true,
      minimap: { enabled: true },
      fontSize: 14,
      fontFamily: tr('label.font_family'),
    });

    this.editorInstance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
      () => {
        onSave();
      },
    );

    monaco.editor.onDidChangeMarkers(() => {
      const currentModel = this.editorInstance.getModel();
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

    return this.editorInstance;
  }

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

  public setModel(model: any): void {
    if (this.editorInstance) this.editorInstance.setModel(model);
  }

  public getModelValue(): string {
    return this.editorInstance?.getModel()?.getValue() || '';
  }

  public clearAllModelMarkers(source: string): void {
    const monaco = (window as any).monaco;
    const currentModel = this.editorInstance?.getModel();
    if (monaco && currentModel)
      monaco.editor.setModelMarkers(currentModel, source, []);
  }

  public setModelMarkers(source: string, errorMarkers: any[]): void {
    const monaco = (window as any).monaco;
    const currentModel = this.editorInstance?.getModel();
    if (monaco && currentModel)
      monaco.editor.setModelMarkers(currentModel, source, errorMarkers);
  }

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
    }
    return targetModel;
  }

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

  /** Sets (or clears, with []) the markers of one file's model under `source`. */
  public setMarkersFor(path: string, source: string, markers: any[]): void {
    const monaco = (window as any).monaco;
    const model = monaco?.editor.getModel(monaco.Uri.parse(`file:///${path}`));
    if (model) monaco.editor.setModelMarkers(model, source, markers);
  }

  /** Disposes the model of a file, if one is open. */
  public disposeModel(path: string): void {
    const monaco = (window as any).monaco;
    monaco?.editor.getModel(monaco.Uri.parse(`file:///${path}`))?.dispose();
  }

  /**
   * TypeScript errors of the given models, from Monaco's own TS worker (the
   * same checker that draws the red squiggles). Warnings and suggestions are ignored.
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
        errors.push({ path: uri.path.slice(1), line: pos.lineNumber, column: pos.column, text: flattenMessage(d.messageText) });
      }
    }
    return errors;
  }

  public isEditorReady(): boolean {
    return !!this.editorInstance;
  }

  public disposeEditor(): void {
    this.extraLibs.forEach((lib) => lib.dispose());
    this.extraLibs.clear();
    if (this.editorInstance) {
      this.editorInstance.dispose();
      this.editorInstance = null;
    }
  }
}

function flattenMessage(message: any): string {
  if (typeof message === 'string') return message;
  const next = (message?.next ?? []).map(flattenMessage).join(' ');
  return [message?.messageText, next].filter(Boolean).join(' ');
}
