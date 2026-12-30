import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ColliderBehaviour, DependencyManager, PackedMeshData, PrefabData, Prefabs, PropBinHeader, PropRendererBehaviour, Resources, Scene, PropHull } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { PropPrefab } from 'src/editor/props/prefab/prop-prefab';
import { PropFilesService } from 'src/editor/props/creator/prop-files.service';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { MeshPoints } from 'src/editor/viewport/gizmos/mesh-points';
import { EngineBehaviours } from 'src/editor/inspectors/engine-behaviour-inspector/engine-behaviours';
import { propSections } from 'src/editor/inspectors/engine-behaviour-inspector/prop-fields';
import { BehaviourTarget } from 'src/editor/inspectors/settings/behaviour-target';
import { testProviders } from '../../../testing/test-providers';

const gl = document.createElement('canvas').getContext('webgl2')!;
const header = (part: Partial<PropBinHeader>) => ({ category: 'tree', footprint: { height: 1.5, radius: 0.4, trunk: 0.02, sink: 0 }, collision: { kind: 'trunk', radius: 0.03, minSize: 0 }, ...part }) as PropBinHeader;

describe('PropPrefab', () => {
  beforeAll(() => new DependencyManager().registerDependencies());

  it('is an entity as big as on a terrain, with the trunk to bump into, and is placed from its file', async () => {
    const data = JSON.parse(JSON.stringify(PropPrefab.of(gl, 'Birch', 'asset://b', header({})))) as PrefabData;
    const load = spyOn(Resources.for(gl), 'getProp').and.rejectWith(new Error('not here'));
    const scene = new Scene(), { root } = await Prefabs.instantiate(gl, scene, data, { prefabUri: 'asset://p' });
    expect(root.name).toBe('Birch');
    expect(root.transform.localScale[1]).toBeCloseTo(6);
    expect(root.getBehaviour(PropRendererBehaviour)?.propUri).toBe('asset://b');
    const collider = root.getBehaviour(ColliderBehaviour)!;
    expect(collider.shape).toEqual({ type: 'cylinder', halfHeight: 0.75, radius: 0.03 });
    expect(collider.offset).toEqual([0, 0.75, 0]);
    root.getBehaviour(PropRendererBehaviour)!.initialize();
    expect(load).toHaveBeenCalledWith('asset://b');
  });

  it('offers the variants it has, and wind only to what sways', () => {
    const renderer = new PropRendererBehaviour(gl), shown = () => propSections(renderer).flatMap((s) => s.fields).filter((f) => !f.when || f.when(new BehaviourTarget(renderer))).map((f) => f.label);
    expect(EngineBehaviours.of(renderer)?.title).toBe('title.prop');
    expect(shown()).not.toContain('label.wind_strength');
    (renderer as unknown as { set: unknown }).set = { header: { wind: 'tree' }, lods: [[], [], []] };
    expect(shown()).toContain('label.wind_strength');
    const variant = propSections(renderer)[0].fields[0] as unknown as { options: () => { value: unknown }[] };
    expect(variant.options().map((o) => o.value)).toEqual([0, 1, 2]);
  });

  it('gives a stone a ball, and what nothing bumps into no collider', () => {
    const stone = header({ category: 'stone', footprint: { height: 0.6, radius: 0.5, trunk: 0, sink: 0 }, collision: { kind: 'sphere', radius: 0.4, minSize: 0.6 } });
    expect(PropPrefab.metres(stone)).toBe(0.25);
    // A tree that tells its height has it, whatever the mesh measures.
    expect(PropPrefab.metres(header({ category: 'tree', metres: 1.5, footprint: { height: 0.75, radius: 0.5, trunk: 0, sink: 0 } }))).toBe(2);
    expect(PropHull.collider(stone, null)?.shape).toEqual({ type: 'sphere', radius: 0.4 });
    expect(PropHull.collider(header({ collision: { kind: 'none', radius: 1, minSize: 0 } }), null)).toBeNull();
  });

  it('boxes a packed mesh by its corners', () => {
    const v = new Float32Array(24);
    v.set([-1, 0, 2], 0);
    v.set([3, 5, -4], 12);
    const points = MeshPoints.of(new PackedMeshData(v, new Uint16Array([0, 1, 0])));
    expect(points.length).toBe(8);
    expect(points.some((p) => p[0] === 3 && p[1] === 0 && p[2] === 2)).toBeTrue();
  });

  it('shows the new prop in the open scene once it is saved', async () => {
    const api = { updateRawAssetContent: () => of({}), uploadAsset: () => of({ id: 'bin' }) };
    TestBed.configureTestingModule({ providers: [...testProviders, { provide: AssetService, useValue: api }] });
    const reload = spyOn(Resources, 'reloadProp');
    await TestBed.inject(PropFilesService).save('p', { id: 'x', path: 'Props/Tree.prop' }, PropDefaults.create('tree'), new Uint8Array(4));
    expect(reload).toHaveBeenCalledOnceWith('asset://bin');
  });
});
