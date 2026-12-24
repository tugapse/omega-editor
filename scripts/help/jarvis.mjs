/** Asks the model on the AI server, through the `ai` command. */
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { helpRoot } from './pages.mjs';

const run = promisify(execFile);
export const prompt = (name) => readFileSync(join(helpRoot, 'prompts', `${name}.md`), 'utf8');

/** Seconds before each new try: long enough for the server to restart. */
const WAITS = [15, 30, 60, 120, 240];

/** The server may be loading a model or starting: asks again before giving up. */
export async function ask(name, text, values = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await askOnce(name, text, values);
    } catch (error) {
      if (attempt === WAITS.length + 1) throw new Error(lastLine(error));
      await new Promise((resolve) => setTimeout(resolve, WAITS[attempt - 1] * 1000));
    }
  }
}

const lastLine = (error) => String(error.stdout || error.message).replace(/\x1B\[[\d;]*m/g, '').trim().split('\n').at(-1);

/** Runs a prompt of help/prompts over a text; `values` fill its ${NAME}s. */
async function askOnce(name, text, values) {
  const dir = mkdtempSync(join(tmpdir(), 'omega-help-'));
  try {
    const file = (as, content) => {
      writeFileSync(join(dir, as), content);
      return join(dir, as);
    };
    const task = prompt(name).replace(/\$\{(\w+)\}/g, (all, key) => values[key] ?? all);
    const out = join(dir, 'answer.md');
    await run('ai', [
      '--system-file', file('system.md', prompt('writer')),
      '--task-file', file('task.md', task),
      '--file', file('sources.md', text),
      '--output-file', out,
    ], { cwd: dir, maxBuffer: 1 << 26, timeout: 15 * 60_000 });
    return tidy(readFileSync(out, 'utf8'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Without the thinking and the code fence some models put around the answer. */
function tidy(answer) {
  return answer.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
    .replace(/^```(?:markdown|md)?\n([\s\S]*?)\n```$/, '$1').trim() + '\n';
}
