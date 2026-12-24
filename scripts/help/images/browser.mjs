/** A Chrome of its own, driven through its debugging protocol. */
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class Browser {
  #process;
  #profile;
  #socket;
  #waiting = new Map();
  #id = 0;

  static async open({ width, height }) {
    const browser = new Browser();
    browser.#profile = mkdtempSync(join(tmpdir(), 'omega-help-chrome-'));
    browser.#process = spawn(process.env.CHROME_BIN ?? 'google-chrome', [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${browser.#profile}`, `--window-size=${width},${height}`,
      '--no-first-run', '--mute-audio', '--ignore-gpu-blocklist', '--use-angle=vulkan', '--enable-features=Vulkan', '--enable-unsafe-swiftshader', 'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    await browser.#connect(await browser.#port());
    await browser.send('Page.enable');
    await browser.send('Runtime.enable');
    await browser.resize(width, height);
    return browser;
  }

  #port() {
    return new Promise((resolve, reject) => {
      let said = '';
      this.#process.stderr.on('data', (data) => {
        said += data;
        const port = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(said)?.[1];
        if (port) resolve(port);
      });
      this.#process.on('error', reject);
      this.#process.on('exit', () => reject(new Error('Chrome closed')));
    });
  }

  async #connect(port) {
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    this.#socket = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      this.#socket.onopen = resolve;
      this.#socket.onerror = reject;
    });
    this.#socket.onmessage = ({ data }) => {
      const { id, result, error } = JSON.parse(data);
      const waiting = this.#waiting.get(id);
      this.#waiting.delete(id);
      if (error) waiting?.reject(new Error(error.message));
      else waiting?.resolve(result);
    };
  }

  send(method, params = {}) {
    const id = ++this.#id;
    this.#socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.#waiting.set(id, { resolve, reject }));
  }

  resize(width, height) {
    return this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }

  /** Runs a function in the page, with plain arguments; gives back what it returns. */
  async run(fn, ...args) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  async go(url) {
    await this.send('Page.navigate', { url });
    await sleep(500);
  }

  /** Waits for a function in the page to give something true. */
  async until(fn, args = [], seconds = 60) {
    for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(250)) {
      const value = await this.run(fn, ...args).catch(() => null);
      if (value) return value;
    }
    throw new Error(`waited ${seconds} s for ${String(fn).slice(0, 120)}`);
  }

  async click(x, y, { button = 'left', count = 1 } = {}) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (let n = 1; n <= count; n++) {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await this.send('Input.dispatchMouseEvent', { type, x, y, button, clickCount: n });
      }
    }
    await sleep(250);
  }

  move(x, y) {
    return this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  }

  /** @param {{ x: number, y: number, width: number, height: number }} [clip] */
  async picture(clip) {
    const { data } = await this.send('Page.captureScreenshot', {
      format: 'webp', quality: 86, ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
    });
    return Buffer.from(data, 'base64');
  }

  async close() {
    const gone = new Promise((resolve) => this.#process.once('exit', resolve));
    // Asked to close, Chrome also ends its own processes, which still write to the profile.
    await this.send('Browser.close').catch(() => this.#process.kill());
    await gone;
    await rm(this.#profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  }
}
