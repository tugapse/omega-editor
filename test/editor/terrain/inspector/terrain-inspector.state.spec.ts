import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EditorResourceLoader } from '@editor/assets/editor-resource-loader.service';
import { EditorService } from '@editor/core/editor.service';
import { TerrainBehaviour } from 'omega-game-engine';
import { BehaviorSubject } from 'rxjs';
import { TerrainInspectorStateService } from 'src/editor/terrain/inspector/terrain-inspector.state';

/**
 * Creates a mock implementation of TerrainBehaviour for testing purposes.
 * @returns {TerrainBehaviour} A mock terrain object.
 */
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

/**
 * Creates an instance of TerrainInspectorStateService within an Angular injection context.
 * @param {EditorService} editorService The service required for injection.
 * @returns {TerrainInspectorStateService} A new instance of the state service.
 */
function createState(editorService: EditorService): TerrainInspectorStateService {
  return TestBed.runInInjectionContext(() => new TerrainInspectorStateService(editorService));
}

/**
 * @description Tests the functionality of TerrainInspectorStateService, ensuring state persistence,
 * tool activation, and proper interaction with the EditorService are handled correctly.
 * @type {describe}
 */
describe('TerrainInspectorStateService', () => {
  /**
   * @type {object} Mocked EditorService dependencies for testing.
   */
  let editorService: {
    terrainTool: BehaviorSubject<unknown>;
    terrainHistoryChanged: EventEmitter<void>;
    onSceneUpdated: EventEmitter<unknown>;
    scene: unknown;
  };
  /** @type {TerrainInspectorStateService} The state service instance under test. */
  let state: TerrainInspectorStateService;
  /** @type {TerrainBehaviour} The mock terrain object used across tests. */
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

  /**
   * @description Verifies that setting and clearing the active tool correctly updates the EditorService's terrainTool BehaviorSubject.
   * @test
   */
  it('publishes and clears active tool state on EditorService', () => {
    state.setTool('raise');
    expect((editorService.terrainTool.value as { tool: string } | null)?.tool).toBe('raise');

    state.setTool('raise');
    expect(editorService.terrainTool.value).toBeNull();
  });

  /**
   * @description Checks that switching the inspector tab to 'chunks' automatically sets the active tool to 'chunks' and updates the EditorService.
   * @test
   */
  it('activates chunks tool automatically when switching to chunks tab', () => {
    state.setTab('chunks');
    expect(state.tab).toBe('chunks');
    expect(state.tool).toBe('chunks');
    expect((editorService.terrainTool.value as { tool: string } | null)?.tool).toBe('chunks');
  });

  /**
   * @description Confirms that the inspector state (tab, brush values, fold status) is correctly persisted across service destruction and recreation.
   * @test
   */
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