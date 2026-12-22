import {
  ColorMaterial, getInspectorSpec, InstancedMeshRendererBehaviour, LitMaterial, MeshRendererBehaviour, RendererBehaviour, UnlitMaterial,
} from 'omega-game-engine';
import { BUILT_IN } from 'src/i18n/built-in';
import { FieldNames } from 'src/editor/inspectors/inspector-spec/field-names';

/** The engine's classes whose inspector attributes name a catalog. */
const CLASSES: (new (...args: any[]) => object)[] = [RendererBehaviour, MeshRendererBehaviour, InstancedMeshRendererBehaviour, ColorMaterial, UnlitMaterial, LitMaterial];

/** What the behaviour inspector never shows as a field (its panel has the switch). */
const NOT_FIELDS = ['active', 'parent'];

/** The keys an inspector looks up for a class: what it shows of its fields, its sections and its lists. */
function keysOf(type: new (...args: any[]) => object): string[] {
  const instance = new type() as Record<string, unknown>;
  const spec = getInspectorSpec(type);
  const ignored = (instance['_serializationIgnoreKeys'] as string[] | undefined) ?? [];
  const prefix = `engine.${spec.namespace}.`;
  const keys: string[] = [];
  for (const name of Object.keys(instance)) {
    const field = spec.fields[name];
    if (name.startsWith('_') || NOT_FIELDS.includes(name) || ignored.includes(name) || field?.hidden || instance[name] == null) continue;
    keys.push(`${prefix}label.${FieldNames.snake(name)}`);
    if (field?.tooltip) keys.push(`${prefix}title.${FieldNames.snake(name)}`);
    for (const option of Object.keys(field?.enum ?? {}).filter((k) => Number.isNaN(+k))) keys.push(`${prefix}option.${FieldNames.snake(option)}`);
  }
  for (const field of Object.values(spec.fields)) if (field.header) keys.push(`${prefix}title.header_${FieldNames.snake(field.header)}`);
  return keys;
}

describe("the engine's inspector texts", () => {
  for (const type of CLASSES) {
    it(`has every text ${type.name} shows in the catalog`, () => {
      expect(getInspectorSpec(type).namespace).withContext('namespace').toBeTruthy();
      const missing = keysOf(type).filter((key) => !(key in BUILT_IN));
      expect(missing).toEqual([]);
    });
  }
});
