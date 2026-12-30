import { MeshRendererBehaviour, RenderLayer } from 'omega-game-engine';
import { DRAWING_SECTIONS, SHADOW_SECTIONS } from 'src/editor/inspectors/renderer-inspector/renderer-fields';
import { RendererTarget } from 'src/editor/inspectors/renderer-inspector/renderer-target';
import { SettingFields } from 'src/editor/inspectors/settings/setting-fields';

describe('renderer fields', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;
  const fields = [...SHADOW_SECTIONS, ...DRAWING_SECTIONS].flatMap((s) => s.fields).filter((f) => !f.at.startsWith('shader.'));

  it('name settings the renderers have', () => {
    const target = new RendererTarget(new MeshRendererBehaviour(gl));
    expect(fields.filter((f) => !target.has(f.at)).map((f) => f.at)).toEqual([]);
  });

  it('show the order among transparent ones only for those', () => {
    const renderer = new MeshRendererBehaviour(gl), shown = () => SettingFields.of(fields, new RendererTarget(renderer)).some((f) => f.at === 'sortOrder');
    renderer.renderLayer = RenderLayer.OPAQUE;
    expect(shown()).toBeFalse();
    renderer.renderLayer = RenderLayer.TRANSPARENT;
    expect(shown()).toBeTrue();
  });
});
