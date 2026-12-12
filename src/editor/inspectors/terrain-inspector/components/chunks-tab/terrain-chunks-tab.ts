import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { tr } from '../../terrain-inspector.utils';

interface ChunkGridCell {
  cx: number;
  cz: number;
  state: 'chunk' | 'free' | 'empty';
}

/** Chunks tab: chunk grid visualization, add/grow/delete chunks, and chunk biome brush. */
@Component({
  selector: 'editor-terrain-chunks-tab',
  imports: [InpectorTogglePanel],
  templateUrl: './terrain-chunks-tab.html',
  styleUrl: './terrain-chunks-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainChunksTab {
  protected readonly tr = tr;

  constructor(
    protected readonly state: TerrainInspectorStateService,
    private readonly confirmation: ConfirmationService,
  ) {}

  /** A chunk's own biome colour in the grid ('' for none). */
  cellBiomeColor(cx: number, cz: number): string {
    const c = this.state.terrain.grid.get(cx, cz);
    const b = c && c.biome >= 0 ? this.state.terrainBiomes[c.biome] : undefined;
    return b ? this.state.biomeColor(b, c!.biome) : '';
  }

  hoverCell(c: ChunkGridCell | null): void {
    this.state.chunkTool.hover = c && c.state === 'free' ? { cx: c.cx, cz: c.cz } : null;
  }

  /** The cells around and under the chunks, as rows for the grid view. */
  get cells(): ChunkGridCell[][] {
    const grid = this.state.terrain.grid;
    const all = grid.all();
    if (!all.length) return [[{ cx: 0, cz: 0, state: 'free' }]];
    const xs = all.map((c) => c.cx);
    const zs = all.map((c) => c.cz);
    const x0 = Math.min(...xs) - 1;
    const x1 = Math.max(...xs) + 1;
    const z0 = Math.min(...zs) - 1;
    const z1 = Math.max(...zs) + 1;
    const free = new Set(grid.freeNeighbours().map(([x, z]) => `${x},${z}`));
    const rows: ChunkGridCell[][] = [];
    for (let z = z0; z <= z1; z++) {
      const row: ChunkGridCell[] = [];
      for (let x = x0; x <= x1; x++) {
        row.push({
          cx: x,
          cz: z,
          state: grid.get(x, z) ? 'chunk' : free.has(`${x},${z}`) ? 'free' : 'empty',
        });
      }
      rows.push(row);
    }
    return rows;
  }

  cellClicked(cell: ChunkGridCell): void {
    if (this.state.biomeBrush !== null && cell.state === 'chunk') {
      this.state.paintChunkBiome(cell.cx, cell.cz);
      return;
    }
    if (cell.state === 'free') {
      this.state.addOrGrowChunk(cell.cx, cell.cz);
      return;
    }
    if (cell.state !== 'chunk' || this.state.terrain.grid.count <= 1) return;
    this.confirmation.confirm({
      title: tr('dialog.delete_chunk_title'),
      message: tr('dialog.delete_chunk_message', { cx: cell.cx, cz: cell.cz }),
      confirmText: tr('dialog.delete_confirm'),
      cancelText: tr('dialog.delete_cancel'),
    }).subscribe((ok) => {
      if (ok) {
        this.state.terrain.history.clear();
        this.state.terrain.removeChunk(cell.cx, cell.cz);
      }
    });
  }
}
