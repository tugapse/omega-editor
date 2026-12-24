/** The projects the pictures are taken in: made for them from the templates, and deleted after. */
export class GuideProjects {
  #made = new Map();

  constructor(site, token) {
    this.site = site;
    this.token = token;
  }

  static async logIn(site, { username, password }) {
    const response = await fetch(`${site}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw new Error(`could not log in (${response.status})`);
    return new GuideProjects(site, (await response.json()).accessToken);
  }

  async #call(path, method = 'GET', body) {
    const response = await fetch(`${this.site}/api${path}`, {
      method, body: body && JSON.stringify(body),
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  /** The project made from a template, and its files. */
  async from(template) {
    if (!this.#made.has(template)) {
      const project = await this.#call('/projects', 'POST', { name: 'My game', template });
      this.#made.set(template, { id: project.id, files: [] });
      const index = await this.#call(`/projects/${project.id}/assets`);
      this.#made.get(template).files = index.assets ?? index.items ?? index;
    }
    return this.#made.get(template);
  }

  async deleteAll() {
    for (const { id } of this.#made.values()) await this.#call(`/projects/${id}`, 'DELETE');
    this.#made.clear();
  }
}
