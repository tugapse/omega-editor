import { TestBed } from '@angular/core/testing';
import { ModelImportService } from 'src/editor/assets/explorer/model-import.service';
import { ModelLoaderService } from 'src/editor/props/creator/model-loader.service';
import { PropFilesService } from 'src/editor/props/creator/prop-files.service';

/** A GLB file with one red triangle. */
function triangleGlb(): Uint8Array {
  const bin = new Uint8Array(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer);
  let json = JSON.stringify({
    asset: { version: '2.0' },
    scenes: [{ nodes: [0] }],
    nodes: [{ name: 'Tri', mesh: 0, translation: [2, 0, 0] }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    materials: [{ name: 'Red', pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1] } }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3' }],
    bufferViews: [{ buffer: 0, byteLength: bin.length }],
    buffers: [{ byteLength: bin.length }],
  });
  json = json.padEnd(Math.ceil(json.length / 4) * 4);
  const out = new Uint8Array(12 + 8 + json.length + 8 + bin.length);
  const view = new DataView(out.buffer);
  [0x46546c67, 2, out.length, json.length, 0x4e4f534a].forEach((v, i) => view.setUint32(i * 4, v, true));
  out.set(new TextEncoder().encode(json), 20);
  view.setUint32(20 + json.length, bin.length, true);
  view.setUint32(24 + json.length, 0x004e4942, true);
  out.set(bin, 28 + json.length);
  return out;
}

describe('ModelLoaderService', () => {
  function loader(bytes: Uint8Array): ModelLoaderService {
    TestBed.configureTestingModule({
      providers: [
        { provide: PropFilesService, useValue: { assetBytes: async () => bytes } },
        { provide: ModelImportService, useValue: { resolveProjectImage: () => undefined } },
      ],
    });
    return TestBed.inject(ModelLoaderService);
  }

  it('reads a GLB file', async () => {
    const model = await loader(triangleGlb()).load('p', 'asset://m');
    expect(model.parts.length).toBe(1);
    expect(model.parts[0].mesh.positions).toEqual([2, 0, 0, 3, 0, 0, 2, 1, 0]);
    expect(model.materials[0]).toEqual(jasmine.objectContaining({ name: 'Red', color: [1, 0, 0, 1] }));
  });

  it('refuses a file that is not a model', async () => {
    await expectAsync(loader(new Uint8Array(64)).load('p', 'asset://m')).toBeRejected();
  });
});
