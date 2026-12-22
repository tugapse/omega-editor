import { ModelData, ModelPartUri } from 'omega-game-engine';
import { IMPORTABLE_MODEL } from '@editor/assets/explorer/model-import.service';

/** A mesh a renderer can draw: a mesh of a model file. */
export interface MeshChoice {
  /** `<model>#mesh/<n>`. */
  uri: string;
  /** The node that holds it in the model, or its number. */
  name: string;
}

/** A model file of the project, as the slot lists it. */
export interface ModelChoice {
  /** `asset://<id>`. */
  uri: string;
  name: string;
}

/** What a mesh slot offers and shows. Pure. */
export class MeshChoices {
  /** Whether an asset is a model file the engine reads. */
  static isModel(asset: { name?: string; filename?: string }): boolean {
    return IMPORTABLE_MODEL.test(asset.name ?? asset.filename ?? '');
  }

  static modelUri(assetId: string): string {
    return `asset://${assetId}`;
  }

  /** The meshes of a model, named after the nodes that hold them (each mesh once). */
  static of(modelUri: string, model: Pick<ModelData, 'nodes' | 'meshes'>): MeshChoice[] {
    const names = new Map<number, string>();
    for (const node of model.nodes) if (node.mesh !== undefined && !names.has(node.mesh)) names.set(node.mesh, node.name);
    return model.meshes.map((_, index) => ({ uri: ModelPartUri.of(modelUri, 'mesh', index), name: names.get(index) || `#${index}` }));
  }

  /**
   * A mesh reference for people: "<model file> › <mesh>", from the names known. The mesh's
   * own name is known only once its model is read; until then, its number.
   */
  static displayName(uri: string, modelNames: ReadonlyMap<string, string>, meshNames: ReadonlyMap<string, string>): string {
    const part = ModelPartUri.parse(uri);
    if (!part) return uri;
    const model = modelNames.get(part.modelUri) ?? part.modelUri.replace(/^asset:\/\//, '');
    return `${model} › ${meshNames.get(uri) ?? `#${part.index}`}`;
  }
}
