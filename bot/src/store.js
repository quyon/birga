// Everything lives in one JSON file, written whole and swapped in: enough for thousands of groups, and nothing to set up.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
export class Store {
  constructor(dir) { this.dir = dir; this.file = join(dir, 'tort.json'); mkdirSync(dir, { recursive: true }); this.d = { games: {}, users: {}, chats: {}, stats: {}, offset: 0 }; try { Object.assign(this.d, JSON.parse(readFileSync(this.file, 'utf8'))); } catch (e) { if (e.code !== 'ENOENT') { console.error('store', e.message); try { renameSync(this.file, this.file + '.broken'); } catch { /* nothing to keep */ } } } }
  touch() { this.t ||= setTimeout(() => this.flush(), 1000); }
  flush() { clearTimeout(this.t); this.t = null; const tmp = this.file + '.tmp'; writeFileSync(tmp, JSON.stringify(this.d)); renameSync(tmp, this.file); }
}
