/** The editor as a person uses it, for taking its picture. */
import { sleep } from './browser.mjs';

/** The centre of the first visible element that matches, and whose text (or title) is the one given. */
function placeOf(selector, text) {
  const same = (value) => value?.trim().replace(/\s+/g, ' ') === text;
  for (const element of document.querySelectorAll(selector)) {
    if (text && !same(element.textContent) && !same(element.title)) continue;
    element.scrollIntoViewIfNeeded?.();
    const { x, y, width, height } = element.getBoundingClientRect();
    if (width && height) return { x, y, width, height };
  }
  return null;
}

export class Editor {
  constructor(browser, site) {
    this.browser = browser;
    this.site = site;
  }

  /** Opens the site logged in, in English and with the default theme. */
  async enter(token) {
    await this.browser.go(`${this.site}/assets/help/index.html`);
    await this.browser.run((value) => {
      localStorage.setItem('omega-auth-token', value);
      localStorage.setItem('omega.locale', 'en-EN');
    }, token);
  }

  /** Opens a scene, and waits for it to be drawn. */
  async openScene(project, name) {
    const scene = project.files.find((f) => f.virtualPath.endsWith(`${name}.scene`));
    if (!scene) throw new Error(`no scene ${name}`);
    await this.browser.go(`${this.site}/editor/${project.id}/${scene.id}`);
    await this.browser.until(() => document.querySelector('app-tree-node') && !document.body.innerText.includes('Loading'), [], 90);
    await sleep(4000);
  }

  find(selector, text = '', seconds = 15) {
    return this.browser.until(placeOf, [selector, text], seconds);
  }

  async click(selector, text, options) {
    const { x, y, width, height } = await this.find(selector, text);
    await this.browser.click(x + width / 2, y + height / 2, options);
  }

  /** Chooses an entry of the menu at the top. */
  async menu(...labels) {
    for (const label of labels) await this.click('[role="menuitem"], [role="menuitemcheckbox"]', label);
    await sleep(800);
  }

  async select(entity) {
    await this.click('.tree-node-name', entity);
    await sleep(800);
  }

  /** Adds a behaviour to the entity selected, by its name. */
  async addBehaviour(name) {
    await this.click('.behaviours-header-container app-icon');
    await this.click('.menu-container .menu-item-name', name);
    await sleep(1000);
  }

  /** Opens the behaviours of the entity selected: the inspector starts with them closed. */
  async unfold() {
    await this.browser.run(() => {
      const panels = document.querySelectorAll('editor-behaviour-panel > editor-inpector-toggle-panel, editor-terrain-inspector > editor-inpector-toggle-panel');
      for (const panel of panels) if (panel.querySelector('.container').classList.contains('collapsed')) panel.querySelector('.chevron').click();
    });
    await sleep(600);
  }

  /** Shows what is inside an entity. */
  expand(entity) {
    return this.browser.run((name) => {
      const row = [...document.querySelectorAll('.tree-node-content')].find((r) => r.querySelector('.tree-node-name')?.textContent.trim() === name);
      row.querySelector('.tree-node-toggle').click();
    }, entity);
  }

  /** Chooses an option of a drop-down list. */
  async choose(selector, option) {
    await this.find(selector);
    await this.browser.run((css, text) => {
      const list = document.querySelector(css);
      list.value = [...list.options].find((o) => o.textContent.trim() === text || (!text && o.index === 1)).value;
      list.dispatchEvent(new Event('change', { bubbles: true }));
    }, selector, option);
    await sleep(2500);
  }

  panel(name) {
    return this.click('[role="tab"], .tab', name);
  }

  /** Shows a folder of the project in the Assets tab; a path to a file opens it. */
  async asset(...path) {
    await this.panel('Assets');
    for (const name of path) await this.click('app-asset-grid [role="option"]', name, { count: 2 });
    await sleep(2500);
  }

  /** The picture of one part of the page, no taller than told, or of all of it. */
  async picture(selector, tallest = Infinity) {
    await this.browser.move(2, 2);
    await sleep(400);
    if (!selector) return this.browser.picture();
    const place = await this.find(selector);
    return this.browser.picture({ ...place, height: Math.min(place.height, tallest) });
  }
}
