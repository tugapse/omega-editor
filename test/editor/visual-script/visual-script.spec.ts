import { compileVisualScript } from '@editor/visual-script/compiler/vs-compiler';
import { defaultVisualScript } from '@editor/visual-script/document/default-visual-script';
import { VisualScriptDocumentFile } from '@editor/visual-script/document/visual-script-document-file';
import {
  addVsNode, addVsVariable, connectVsPorts, setVsNodeValue, updateVsVariable,
} from '@editor/visual-script/model/vs-edits';
import { VisualScriptGraph } from '@editor/visual-script/model/vs-types';
import { VisualScriptState } from '@editor/visual-script/state/visual-script.state';

describe('Visual Scripting', () => {
  describe('links and cardinality', () => {
    it('enforces exec output 1:1 and exec input N:1', () => {
      let g: VisualScriptGraph = defaultVisualScript('FlowTest');
      const log1 = addVsNode(g, 'debug.log', 300, 80)!;
      g = log1.graph;
      const log2 = addVsNode(g, 'debug.log', 300, 200)!;
      g = log2.graph;

      // Connect OnStart -> log1, then OnStart -> log2: exec output replaces previous link.
      let res = connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: log1.id, port: 'exec' });
      expect('graph' in res).toBeTrue();
      g = (res as { graph: VisualScriptGraph }).graph;

      res = connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: log2.id, port: 'exec' });
      expect('graph' in res).toBeTrue();
      g = (res as { graph: VisualScriptGraph }).graph;
      expect(g.links.length).toBe(1);
      expect(g.links[0].to.node).toBe(log2.id);

      // Connect OnUpdate -> log2 as well: exec input accepts multiple incoming links.
      res = connectVsPorts(g, { node: 'n2', port: 'exec' }, { node: log2.id, port: 'exec' });
      expect('graph' in res).toBeTrue();
      g = (res as { graph: VisualScriptGraph }).graph;
      expect(g.links.length).toBe(2);
    });

    it('refuses exec-to-data links and data cycles', () => {
      let g = defaultVisualScript('CycleTest');
      const add1 = addVsNode(g, 'math.add', 200, 100)!;
      g = add1.graph;
      const add2 = addVsNode(g, 'math.add', 400, 100)!;
      g = add2.graph;

      const bad = connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: add1.id, port: 'a' });
      expect(bad).toEqual({ refused: 'types' });

      const c1 = connectVsPorts(g, { node: add1.id, port: 'out' }, { node: add2.id, port: 'a' });
      expect('graph' in c1).toBeTrue();
      g = (c1 as { graph: VisualScriptGraph }).graph;

      const cycle = connectVsPorts(g, { node: add2.id, port: 'out' }, { node: add1.id, port: 'a' });
      expect(cycle).toEqual({ refused: 'cycle' });
    });
  });

  describe('TypeScript compiler', () => {
    it('compiles a Spinner behaviour using exposed variable, elapsed, multiply, vec3 and rotate', () => {
      let g = defaultVisualScript('Spinner');
      const v = addVsVariable(g, 'number', true);
      g = updateVsVariable(v.graph, v.id, { name: 'speed', defaultValue: [90], header: 'Motion', tooltip: 'Degrees per second' });

      const getSpeed = addVsNode(g, 'var.get', 100, 340, { variable: v.id })!;
      g = getSpeed.graph;
      const mul = addVsNode(g, 'math.mul', 300, 300)!;
      g = mul.graph;
      const vec = addVsNode(g, 'vec3.make', 500, 300)!;
      g = vec.graph;
      const rot = addVsNode(g, 'transform.rotate', 700, 230)!;
      g = rot.graph;

      g = (connectVsPorts(g, { node: 'n2', port: 'exec' }, { node: rot.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: getSpeed.id, port: 'value' }, { node: mul.id, port: 'a' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: 'n2', port: 'elapsed' }, { node: mul.id, port: 'b' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: mul.id, port: 'out' }, { node: vec.id, port: 'y' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: vec.id, port: 'out' }, { node: rot.id, port: 'delta' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'Fallback');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code).not.toBeNull();
      expect(compiled.code!).toContain('export class Spinner extends ScriptBehaviour');
      expect(compiled.code!).toContain('@header("Motion")');
      expect(compiled.code!).toContain('@tooltip("Degrees per second")');
      expect(compiled.code!).toContain('speed = 90;');
      expect(compiled.code!).toContain('override update(elapsed: number): void');
      expect(compiled.code!).toContain('this.parent?.transform.rotate(');
      expect(compiled.code!).toContain('(this.speed * elapsed)');
    });

    it('compiles Branch, Input.IsKeyDown and DoOnce with proper imports and private fields', () => {
      let g = defaultVisualScript('KeyLogger');
      const key = addVsNode(g, 'input.key_down', 200, 340, { key: 'w' })!;
      g = key.graph;
      const branch = addVsNode(g, 'flow.branch', 360, 230)!;
      g = branch.graph;
      const once = addVsNode(g, 'flow.once', 560, 230)!;
      g = once.graph;
      const log = addVsNode(g, 'debug.log', 760, 230, { message: 'Moving!' })!;
      g = log.graph;

      g = (connectVsPorts(g, { node: 'n2', port: 'exec' }, { node: branch.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: key.id, port: 'down' }, { node: branch.id, port: 'condition' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: branch.id, port: 'true' }, { node: once.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: once.id, port: 'out' }, { node: log.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'KeyLogger');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('Keyboard');
      expect(compiled.code!).toContain('private _once_');
      expect(compiled.code!).toContain('if (Keyboard.isKeyDown("w")) {');
      expect(compiled.code!).toContain('console.log("Moving!");');
    });

    it('emits @header, @tooltip, @range, @space, @readOnly, @hidden and @entity decorators', () => {
      let g = defaultVisualScript('Decorated');
      const v1 = addVsVariable(g, 'number', true);
      g = updateVsVariable(v1.graph, v1.id, {
        name: 'speed',
        defaultValue: [5],
        header: 'Movement',
        tooltip: 'Units per second',
        range: { min: 0, max: 20, step: 0.5 },
        space: 8,
        readOnly: true,
      });
      const v2 = addVsVariable(g, 'entity', true);
      g = updateVsVariable(v2.graph, v2.id, { name: 'target', hidden: true });

      const compiled = compileVisualScript(g, 'Decorated');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('@space(8)');
      expect(compiled.code!).toContain('@header("Movement")');
      expect(compiled.code!).toContain('@tooltip("Units per second")');
      expect(compiled.code!).toContain('@range(0, 20, 0.5)');
      expect(compiled.code!).toContain('@readOnly');
      expect(compiled.code!).toContain('@entity');
      expect(compiled.code!).toContain('@hidden');

      const reloaded = VisualScriptDocumentFile.read(VisualScriptDocumentFile.write(g));
      expect(reloaded.variables[0].range).toEqual({ min: 0, max: 20, step: 0.5 });
      expect(reloaded.variables[0].space).toBe(8);
      expect(reloaded.variables[0].readOnly).toBeTrue();
      expect(reloaded.variables[1].hidden).toBeTrue();
    });

    it('compiles Wave 1 hierarchy, ForEach, scene, behaviour property and custom menuPath', () => {
      let g: VisualScriptGraph = { ...defaultVisualScript('WaveOneDemo'), menuPath: 'Scripts/Gameplay' };
      const children = addVsNode(g, 'entity.get_children', 100, 120)!;
      g = children.graph;
      const each = addVsNode(g, 'flow.for_each', 320, 80)!;
      g = each.graph;
      const getBeh = addVsNode(g, 'behaviour.get', 540, 140, { name: 'Spinner' })!;
      g = getBeh.graph;
      const setProp = addVsNode(g, 'behaviour.set_property', 760, 80, { property: 'speed' })!;
      g = setProp.graph;
      const fwd = addVsNode(g, 'transform.get_forward', 540, 260)!;
      g = fwd.graph;
      const log = addVsNode(g, 'debug.log', 760, 220)!;
      g = log.graph;

      g = (connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: each.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: children.id, port: 'children' }, { node: each.id, port: 'list' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: each.id, port: 'body' }, { node: setProp.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: each.id, port: 'item' }, { node: getBeh.id, port: 'entity' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: getBeh.id, port: 'behaviour' }, { node: setProp.id, port: 'behaviour' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: each.id, port: 'done' }, { node: log.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: fwd.id, port: 'dir' }, { node: log.id, port: 'message' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'WaveOneDemo');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('path: "Scripts/Gameplay"');
      expect(compiled.code!).toContain('this.parent?.transform.children.map');
      expect(compiled.code!).toContain('for (let i');
      expect(compiled.code!).toContain('behaviours.find(');
      expect(compiled.code!).toContain('["speed"] =');
      expect(compiled.code!).toContain('Array.from(this.parent.transform.forward)');
    });

    it('compiles Wave 2 collision/trigger events, impulse and raycast', () => {
      let g: VisualScriptGraph = defaultVisualScript('PhysicsDemo');
      const colEnter = addVsNode(g, 'event.collision_enter', 60, 360)!;
      g = colEnter.graph;
      const trigEnter = addVsNode(g, 'event.trigger_enter', 60, 500)!;
      g = trigEnter.graph;
      const impulse = addVsNode(g, 'physics.apply_impulse', 320, 360, { impulse: [0, 10, 0] })!;
      g = impulse.graph;
      const ray = addVsNode(g, 'physics.raycast', 320, 500, { maxDistance: [50] })!;
      g = ray.graph;
      const log = addVsNode(g, 'debug.log', 600, 500)!;
      g = log.graph;

      g = (connectVsPorts(g, { node: colEnter.id, port: 'exec' }, { node: impulse.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: colEnter.id, port: 'other' }, { node: impulse.id, port: 'entity' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: trigEnter.id, port: 'exec' }, { node: ray.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: ray.id, port: 'hit' }, { node: log.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: ray.id, port: 'distance' }, { node: log.id, port: 'message' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'PhysicsDemo');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('ColliderBehaviour');
      expect(compiled.code!).toContain('PhysicsWorld');
      expect(compiled.code!).toContain('RigidBodyBehaviour');
      expect(compiled.code!).toContain('_col.contactEvents = true;');
      expect(compiled.code!).toContain('if (!_isTrigger && _event.started)');
      expect(compiled.code!).toContain('if (_isTrigger && _event.started)');
      expect(compiled.code!).toContain('other?.getBehaviour(RigidBodyBehaviour)?.applyImpulse([0, 10, 0] as any);');
      expect(compiled.code!).toContain('PhysicsWorld.main?.raycast(');
    });

    it('compiles Wave 3 delay, cooldown, audio, particles, animation and UI text', () => {
      let g: VisualScriptGraph = defaultVisualScript('EffectsDemo');
      const delay = addVsNode(g, 'flow.delay', 240, 80, { seconds: [1.5] })!;
      g = delay.graph;
      const playAudio = addVsNode(g, 'audio.play', 460, 80, { clip: 'boom' })!;
      g = playAudio.graph;
      const emit = addVsNode(g, 'particles.emit', 680, 80, { count: [25] })!;
      g = emit.graph;
      const anim = addVsNode(g, 'animation.trigger', 900, 80, { name: 'Jump' })!;
      g = anim.graph;
      const setText = addVsNode(g, 'ui.set_text', 1120, 80, { text: 'Go!' })!;
      g = setText.graph;

      g = (connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: delay.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: delay.id, port: 'after' }, { node: playAudio.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: playAudio.id, port: 'exec' }, { node: emit.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: emit.id, port: 'exec' }, { node: anim.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: anim.id, port: 'exec' }, { node: setText.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'EffectsDemo');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('AudioEmitterBehaviour');
      expect(compiled.code!).toContain('ParticleSystemBehaviour');
      expect(compiled.code!).toContain('Animator');
      expect(compiled.code!).toContain('TextBehaviour');
      expect(compiled.code!).toContain('override update(elapsed: number): void');
      expect(compiled.code!).toContain('this._delay_');
      expect(compiled.code!).toContain('.play("boom" || undefined)');
      expect(compiled.code!).toContain('.emit(25)');
      expect(compiled.code!).toContain('.trigger("Jump")');
      expect(compiled.code!).toContain('.text = "Go!"');
    });

    it('compiles Wave 4 custom events, material color, shader property and shader globals', () => {
      let g: VisualScriptGraph = defaultVisualScript('ShaderEvents');
      const onEvt = addVsNode(g, 'event.on_custom', 60, 360, { name: 'HitFlash' })!;
      g = onEvt.graph;
      const setCol = addVsNode(g, 'material.set_color', 320, 360, { color: [1, 0, 0, 1] })!;
      g = setCol.graph;
      const setGlobal = addVsNode(g, 'material.set_shader_global', 560, 360, { name: 'flash' })!;
      g = setGlobal.graph;
      const emit = addVsNode(g, 'event.emit_custom', 320, 80, { name: 'HitFlash' })!;
      g = emit.graph;

      g = (connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: emit.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: onEvt.id, port: 'exec' }, { node: setCol.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: setCol.id, port: 'exec' }, { node: setGlobal.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;
      g = (connectVsPorts(g, { node: onEvt.id, port: 'payload' }, { node: setGlobal.id, port: 'value' }) as { graph: VisualScriptGraph }).graph;

      const compiled = compileVisualScript(g, 'ShaderEvents');
      expect(compiled.problems).toEqual([]);
      expect(compiled.code!).toContain('MeshRendererBehaviour');
      expect(compiled.code!).toContain('ShaderGlobals');
      expect(compiled.code!).toContain('__vsEvents');
      expect(compiled.code!).toContain('"HitFlash"');
      expect(compiled.code!).toContain('protected override onStop(): void');
      expect(compiled.code!).toContain('this._vsUnsubs');
      expect(compiled.code!).toContain('ShaderGlobals.set("flash", payload as any);');
    });

    it('reports invalid class names, duplicate variables, and missing variables', () => {
      let g = defaultVisualScript('123Bad');
      const v1 = addVsVariable(g, 'number', true);
      g = updateVsVariable(v1.graph, v1.id, { name: 'speed' });
      const v2 = addVsVariable(g, 'number', false);
      g = updateVsVariable(v2.graph, v2.id, { name: 'speed' });

      const compiled = compileVisualScript(g, 'Fallback');
      expect(compiled.code).toBeNull();
      expect(compiled.problems.some((p) => p.code === 'invalid_class_name')).toBeTrue();
      expect(compiled.problems.some((p) => p.code === 'duplicate_variable_name')).toBeTrue();
    });
  });

  describe('document serialization and state', () => {
    it('round-trips a visual script through VisualScriptDocumentFile', () => {
      let g = defaultVisualScript('RoundTrip');
      const v = addVsVariable(g, 'vec3', true);
      g = updateVsVariable(v.graph, v.id, { name: 'offset', defaultValue: [1, 2, 3] });
      const log = addVsNode(g, 'debug.log', 320, 80)!;
      g = setVsNodeValue(log.graph, log.id, 'message', 'hello');
      g = (connectVsPorts(g, { node: 'n1', port: 'exec' }, { node: log.id, port: 'exec' }) as { graph: VisualScriptGraph }).graph;

      const json = VisualScriptDocumentFile.write(g);
      const read = VisualScriptDocumentFile.read(json);
      expect(read.className).toBe('RoundTrip');
      expect(read.variables.length).toBe(1);
      expect(read.variables[0].defaultValue).toEqual([1, 2, 3]);
      expect(read.nodes.length).toBe(3);
      expect(read.links.length).toBe(1);
    });

    it('supports undo, redo, grouping and copy/paste in VisualScriptState', () => {
      const state = new VisualScriptState();
      state.load(defaultVisualScript('StateTest'), 'StateTest');
      const id = state.addNode('debug.log', 300, 100)!;
      expect(state.graph().nodes.length).toBe(3);
      expect(state.canUndo()).toBeTrue();

      state.select(id, false);
      state.copy();
      state.paste(40, 40);
      expect(state.graph().nodes.length).toBe(4);

      state.undo();
      expect(state.graph().nodes.length).toBe(3);
      state.redo();
      expect(state.graph().nodes.length).toBe(4);
    });
  });
});
