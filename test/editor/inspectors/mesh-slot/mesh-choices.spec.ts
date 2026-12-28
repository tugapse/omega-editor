import { quat, vec3 } from 'gl-matrix';
import { MeshData } from 'omega-game-engine';
import { MeshChoices } from 'src/editor/inspectors/mesh-slot/mesh-choices';
import { ModelImportService } from 'src/editor/assets/explorer/model-import.service';

const node = (name: string, mesh?: number) => ({ name, parent: -1, translation: vec3.create(), rotation: quat.create(), scale: vec3.fromValues(1, 1, 1), mesh });

describe('MeshChoices', () => {
  it('names the meshes of a model after their nodes, each once', () => {
    const meshes = [new MeshData([]), new MeshData([]), new MeshData([])];
    const choices = MeshChoices.of('asset://m', { nodes: [node('Root'), node('Body', 0), node('Wheel', 1), node('Wheel copy', 1)], meshes });
    expect(choices).toEqual([
      { uri: 'asset://m#mesh/0', name: 'Body' },
      { uri: 'asset://m#mesh/1', name: 'Wheel' },
      { uri: 'asset://m#mesh/2', name: '#2' },
    ]);
  });

  it('shows a reference with the names it knows', () => {
    const models = new Map([['asset://m', 'car.obj']]);
    const meshes = new Map([['asset://m#mesh/1', 'Wheel']]);
    expect(MeshChoices.displayName('asset://m#mesh/1', models, meshes)).toBe('car.obj › Wheel');
    expect(MeshChoices.displayName('asset://x#mesh/0', models, meshes)).toBe('x › #0');
  });

  it('takes the model files the engine reads, OBJ and GLB among them', () => {
    expect(['a.obj', 'b.FBX', 'c.dae', 'd.GLB', 'e.gltf', 'f.png'].map((name) => MeshChoices.isModel({ name }))).toEqual([true, true, true, true, false, false]);
    expect(ModelImportService.isImportable('chair.obj')).toBeTrue();
  });
});

describe('a mesh of an OBJ file in a renderer', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;
  const OBJ = 'o Quad\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1 2 3 4\no Tri\nf 1 2 3\n';

  it('is read by the engine and drawn by a renderer that started without one', async () => {
    const { MeshRendererBehaviour, Resources } = await import('omega-game-engine');
    const url = URL.createObjectURL(new Blob([OBJ], { type: 'text/plain' }));
    try {
      const model = await Resources.for(gl).getModel(url);
      const choices = MeshChoices.of(url, model);
      expect(choices.map((c) => c.name)).toEqual(['Quad', 'Tri']);
      const renderer = new MeshRendererBehaviour(gl);
      await renderer.useMeshUri(choices[1].uri);
      expect(renderer.meshUri).toBe(`${url}#mesh/1`);
      expect(renderer.mesh.meshData?.indices).toEqual([0, 1, 2]);
    } finally {
      URL.revokeObjectURL(url);
    }
  });
});
