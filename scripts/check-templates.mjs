// Checks the project templates of omega-api: files, types, scripts and tests.
//   node scripts/check-templates.mjs [id...]
// The templates are in ../omega-api/templates/projects (override with TEMPLATES_ROOT).
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFiles, filesUnder } from './templates/template-files.mjs';
import { TemplateScripts } from './templates/template-scripts.mjs';
import { TemplateTypes } from './templates/template-types.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const templates = resolve(process.env.TEMPLATES_ROOT ?? join(root, '../omega-api/templates/projects'));
const temp = await mkdtemp(join(tmpdir(), 'omega-templates-'));
let failed = 0;
try {
  const all = (await readdir(templates, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
  const ids = process.argv.length > 2 ? process.argv.slice(2) : all;
  const types = await TemplateTypes.create(join(root, 'node_modules/omega-game-engine/dist/omega-game-engine.d.ts'), temp);
  const scripts = await TemplateScripts.create(root, temp);

  for (const id of ids) {
    console.log(id);
    const dir = join(templates, id);
    const scriptsDir = join(dir, 'Files/Scripts');
    const sources = (await filesUnder(scriptsDir)).filter((f) => /\.(ts|js)$/.test(f));
    const tests = (await filesUnder(join(dir, 'tests'))).filter((f) => f.endsWith('.test.ts'));
    const problems = [
      ...(await checkFiles(dir)),
      ...types.check(scriptsDir, sources),
      ...(await scripts.check(scriptsDir, sources)),
      ...(await scripts.test(join(dir, 'tests'), tests)),
    ];
    for (const problem of problems) console.error(`  x ${problem}`);
    if (problems.length) failed++;
    else console.log('  ok');
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
