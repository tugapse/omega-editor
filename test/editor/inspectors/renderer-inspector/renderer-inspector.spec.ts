import { TestBed } from '@angular/core/testing';
import { LitMaterial, LitShader, MeshRendererBehaviour, RenderLayer, Texture, TextureFilterMode, TextureWrapMode, UnlitMaterial, UnlitShader } from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { TextureTarget } from 'src/editor/inspectors/material-settings/texture-sampling/texture-target';
import { RendererInspector } from 'src/editor/inspectors/renderer-inspector/renderer-inspector';
import { RendererTarget } from 'src/editor/inspectors/renderer-inspector/renderer-target';

/** A context that takes every call and draws nothing: the tests' browser has no WebGL. */
const fakeGl = () => new Proxy({}, { get: (_, name) => (/^[A-Z0-9_]+$/.test(String(name)) ? 1 : () => ({})) }) as WebGL2RenderingContext;

describe('RendererInspector', () => {
  let renderer: MeshRendererBehaviour, el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RendererInspector], providers: testProviders });
    renderer = new MeshRendererBehaviour(fakeGl());
  });

  const open = () => {
    const fixture = TestBed.createComponent(RendererInspector);
    fixture.componentRef.setInput('renderer', renderer);
    fixture.detectChanges();
    el = fixture.nativeElement;
  };

  it('shows the whole of a lit material, with labels from the catalog', () => {
    renderer.shader = new LitShader(fakeGl(), new LitMaterial());
    open();
    expect(el.querySelectorAll('editor-texture-slot').length).toBe(6);
    expect(el.querySelector('editor-shader-inspector')).toBeNull();
    expect(el.innerHTML).not.toMatch(/(label|title|info|option|button)\.[a-z]/);
  });

  it('an unlit material has one texture and no surface', () => {
    renderer.shader = new UnlitShader(fakeGl(), new UnlitMaterial());
    open();
    expect(el.querySelectorAll('editor-texture-slot').length).toBe(1);
    expect(el.textContent).not.toContain('Roughness');
  });

  it('a material of the project keeps the general inspector', () => {
    class Lava extends LitMaterial { heat = 3; }
    renderer.shader = new LitShader(fakeGl(), new Lava());
    open();
    expect(el.querySelector('editor-shader-inspector')).not.toBeNull();
  });

  it('is for the engine\'s renderers, not for a script\'s', () => {
    class Own extends MeshRendererBehaviour {}
    expect(RendererInspector.shows(renderer)).toBeTrue();
    expect(RendererInspector.shows(new Own(fakeGl()))).toBeFalse();
  });

  it('another shader file is compiled, another order is not', () => {
    const shader = (renderer.shader = new LitShader(fakeGl(), new LitMaterial())), compiled = spyOn(shader, 'recompile');
    const target = new RendererTarget(renderer);
    target.set('renderLayer', RenderLayer.TRANSPARENT);
    expect(renderer.renderLayer).toBe(RenderLayer.TRANSPARENT);
    expect(compiled).not.toHaveBeenCalled();
    target.set('shader.fragUri', 'assets/shaders/frag/color.frag');
    expect(compiled).toHaveBeenCalledTimes(1);
  });

  it('a texture with smaller copies is magnified with a filter WebGL takes, and repeats both ways', () => {
    const texture = Object.assign(Object.create(Texture.prototype), {}) as Texture, target = new TextureTarget(texture);
    target.set('minFilter', TextureFilterMode.NEAREST_MIPMAP_LINEAR);
    expect([texture.minFilter, texture.magFilter]).toEqual([TextureFilterMode.NEAREST_MIPMAP_LINEAR, TextureFilterMode.NEAREST]);
    target.set('wrapS', TextureWrapMode.REPEAT);
    expect([texture.wrapS, texture.wrapT]).toEqual([TextureWrapMode.REPEAT, TextureWrapMode.REPEAT]);
  });
});
