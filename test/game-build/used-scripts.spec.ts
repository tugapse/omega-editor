import { ScriptTemplates } from 'src/code-editor/script-templates';
import { UsedScripts } from 'src/game-build/used-scripts';

describe('UsedScripts', () => {
  const behaviour = (name: string, extra = '') => extra + ScriptTemplates.create('behaviour', name);
  const files = new Map([
    ['main.ts', ScriptTemplates.create('game', 'Game')],
    ['Own.ts', behaviour('Own')],
    ['/Packages/Hero/Scripts/main.ts', ScriptTemplates.create('game', 'Game')],
    ['/Packages/Hero/Scripts/Player.ts', behaviour('Player', "import { legs } from './legs';\n")],
    ['/Packages/Hero/Scripts/legs.ts', 'export const legs = 2;'],
    ['/Packages/Hero/Scripts/Elevator.ts', behaviour('Elevator')],
    ['Packages/Doors/Door.ts', behaviour('Door')],
  ]);
  const used = (names: string[], more: [string, string][] = []) => [...UsedScripts.of(new Map([...files, ...more]), new Set(names)).keys()];

  it("takes the project's own scripts, and nothing of packages it does not use", () => {
    expect(used([])).toEqual(['main.ts', 'Own.ts']);
  });

  it('takes the behaviours the scenes have, with what they import', () => {
    expect(used(['Player'])).toEqual(['main.ts', 'Own.ts', '/Packages/Hero/Scripts/Player.ts', '/Packages/Hero/Scripts/legs.ts']);
    expect(used(['Door'])).toContain('Packages/Doors/Door.ts');
  });

  it('takes what a script imports or makes by its name', () => {
    expect(used([], [['A.ts', "import { Elevator } from '../Packages/Hero/Scripts/Elevator';"]])).toContain('/Packages/Hero/Scripts/Elevator.ts');
    expect(used([], [['A.ts', "make('Player');"]])).toContain('/Packages/Hero/Scripts/legs.ts');
  });

  it('takes one whose name is only known when it runs', () => {
    expect(used([], [['/Packages/X/Odd.ts', 'export class Odd extends ScriptBehaviour { static metadata = describe(Odd); }']])).toContain('/Packages/X/Odd.ts');
  });
});
