import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EditorResourceLoader } from '@editor/services/editor-resource-loader.service';
import { EditorService } from '@editor/services/editor.service';
import { TerrainBehaviour } from 'omega-game-engine';
import { BehaviorSubject } from 'rxjs';
import { TerrainInspectorStateService } from './terrain-inspector.state';

function makeMockTerrain(): TerrainBehaviour {
  return {
    material: { layers: [{ name: 'Grass', ground: 'grass' }, { name: 'Rock', ground: 'rock' }] },
    settings: { size: 64, resolution: 64 },
    history: { canUndo: false, canRedo: false, clear: jasmine.createSpy('clear') },
    grid: { count: 1, all: () => [], biomeOverrides: () => [], get: () => null },
    relief: undefined,
    caves: [],
    parent: null,
    undo: jasmine.createSpy('undo'),
    redo: jasmine.createSpy('redo'),
    hasPaintedPlants: () => false,
    clearPlants: jasmine.createSpy('clearPlants'),
  } as unknown as TerrainBehaviour;
}

/** The service injects optional dependencies in field initializers, so it must be built in an injection context. */
function createState(editorService: EditorService): TerrainInspectorStateService {
  return TestBed.runInInjectionContext(() => new TerrainInspectorStateService(editorService));
}

describe('TerrainInspectorStateService', () => {
  let editorService: {
    terrainTool: BehaviorSubject<unknown>;
    terrainHistoryChanged: EventEmitter<void>;
    onSceneUpdated: EventEmitter<unknown>;
    scene: unknown;
  };
  let state: TerrainInspectorStateService;
  let terrain: TerrainBehaviour;

  beforeEach(() => {
    // The real loader needs HttpClient and the API; these tests never load textures.
    TestBed.configureTestingModule({ providers: [{ provide: EditorResourceLoader, useValue: null }] });
    editorService = {
      terrainTool: new BehaviorSubject<unknown>(null),
      terrainHistoryChanged: new EventEmitter<void>(),
      onSceneUpdated: new EventEmitter<unknown>(),
      scene: {},
    };
    terrain = makeMockTerrain();
    state = createState(editorService as unknown as EditorService);
    state.init(terrain, () => {});
  });

  afterEach(() => {
    state.destroy();
  });

  it('publishes and clears active tool state on EditorService', () => {
    state.setTool('raise');
    expect((editorService.terrainTool.value as { tool: string } | null)?.tool).toBe('raise');

    state.setTool('raise');
    expect(editorService.terrainTool.value).toBeNull();
  });

  it('activates chunks tool automatically when switching to chunks tab', () => {
    state.setTab('chunks');
    expect(state.tab).toBe('chunks');
    expect(state.tool).toBe('chunks');
    expect((editorService.terrainTool.value as { tool: string } | null)?.tool).toBe('chunks');
  });

  it('persists and restores inspector memory per terrain instance', () => {
    state.setTab('layers');
    state.setBrushValue('radius', 42);
    state.setFolded('generator', false);
    state.destroy();

    const restored = createState(editorService as unknown as EditorService);
    restored.init(terrain, () => {});
    expect(restored.tab).toBe('layers');
    expect(restored.brush.radius).toBe(42);
    expect(restored.isFolded('generator')).toBeFalse();
    restored.destroy();
  });
});
