import { ObjectInstanciator } from 'omega-game-engine';
import { ScriptRegistryService } from 'src/editor/core/script-registry.service';

describe('ScriptRegistryService', () => {
  it('tells the scripts that are gone, unless something else registers them again', () => {
    const registry = new ScriptRegistryService();
    ObjectInstanciator.addDependency('RegistrySpecA', () => ({}));
    ObjectInstanciator.addDependency('RegistrySpecB', () => ({}));
    registry.loaded(['RegistrySpecA', 'RegistrySpecB']);
    expect(registry.isGone('RegistrySpecA')).toBeFalse();
    registry.loaded(['RegistrySpecB']);
    expect(registry.isGone('RegistrySpecA')).toBeTrue();
    expect(registry.isGone('RegistrySpecB')).toBeFalse();
    expect(registry.isGone('RotateBehaviour')).toBeFalse();
    ObjectInstanciator.addDependency('RegistrySpecA', () => ({}));
    expect(registry.isGone('RegistrySpecA')).toBeFalse();
  });
});
