import { SortingLayerEdits } from 'src/editor/project/sorting-layer-edits';

describe('SortingLayerEdits', () => {
  const layers = ['Background', 'Default', 'Foreground'];

  it('adds layers at the front with free names', () => {
    expect(SortingLayerEdits.add(['Default', 'Layer'], 'Layer')).toEqual(['Default', 'Layer', 'Layer 2']);
  });

  it('renames, but never Default nor onto a taken name', () => {
    expect(SortingLayerEdits.rename(layers, 'Background', ' Sky ')).toEqual(['Sky', 'Default', 'Foreground']);
    expect(SortingLayerEdits.rename(layers, 'Default', 'Main')).toBeNull();
    expect(SortingLayerEdits.rename(layers, 'Background', 'Foreground')).toBeNull();
    expect(SortingLayerEdits.rename(layers, 'Background', '')).toBeNull();
  });

  it('removes any layer but Default, and moves layers within the list', () => {
    expect(SortingLayerEdits.remove(layers, 'Default')).toEqual(layers);
    expect(SortingLayerEdits.remove(layers, 'Foreground')).toEqual(['Background', 'Default']);
    expect(SortingLayerEdits.move(layers, 'Foreground', -1)).toEqual(['Background', 'Foreground', 'Default']);
    expect(SortingLayerEdits.move(layers, 'Background', -1)).toEqual(layers);
  });
});
