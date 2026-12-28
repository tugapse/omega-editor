#!/usr/bin/env node
/**
 * Takes the guide's pictures (help/images/<name>.webp) in a running editor, with sample projects made
 * for it and deleted after. By hand, when the editor's look changes; never part of the build.
 *
 *   OMEGA_ACCOUNT=<file with username and password> node scripts/help-images.mjs [name…]
 *
 * EDITOR_URL is the editor (http://localhost:4200); IMAGES_TO, another folder for the pictures.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Browser } from './help/images/browser.mjs';
import { GuideProjects } from './help/images/api.mjs';
import { Editor } from './help/images/editor.mjs';
import { SHOTS } from './help/images/shots.mjs';
import { helpRoot } from './help/pages.mjs';

const SIZE = [1440, 860];
const site = process.env.EDITOR_URL ?? 'http://localhost:4200';
const folder = process.env.IMAGES_TO ?? join(helpRoot, 'images');
const names = process.argv.slice(2);
const shots = SHOTS.filter((shot) => !names.length || names.includes(shot.name));

if (!process.env.OMEGA_ACCOUNT) throw new Error('OMEGA_ACCOUNT must name the file with the account to use');
const projects = await GuideProjects.logIn(site, JSON.parse(readFileSync(process.env.OMEGA_ACCOUNT, 'utf8')));
const browser = await Browser.open({ width: SIZE[0], height: SIZE[1] });
const editor = new Editor(browser, site);
mkdirSync(folder, { recursive: true });
try {
  await editor.enter(projects.token);
  for (const { name, template, scene, scripts = {}, size = SIZE, take } of shots) {
    const save = (picture, to = name) => writeFileSync(join(folder, `${to}.webp`), picture);
    try {
      await browser.resize(...size);
      if (scene) {
        const project = await projects.from(template);
        for (const [file, code] of Object.entries(scripts)) await projects.addScript(project, file, code());
        await editor.openScene(project, scene);
      }
      save(await take(editor));
      console.log(name);
    } catch (error) {
      console.error(`${name}: ${error.message}`);
      if (process.env.IMAGES_TO) save(await browser.picture(), `${name}-failed`);
      process.exitCode = 1;
    }
  }
} finally {
  await projects.deleteAll();
  await browser.close();
}
