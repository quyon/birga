// Everything lives in one JSON file, written whole and swapped in: a change of money, items and the game is saved together or not at all.
// If a write fails, `fail` stops the process: the file on disk is still the last good state, and Telegram sends the unconfirmed updates again.
import { appendFileSync, closeSync, copyFileSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeSync } from 'node:fs'; import { join } from 'node:path';
export class Store {
  constructor(dir) {
    this.dir = dir; this.file = join(dir, 'tort.json'); this.bak = join(dir, 'tort.bak'); mkdirSync(dir, { recursive: true }); this.d = { games: {}, users: {}, chats: {}, stats: {}, offset: 0 }; this.fail = e => { throw e; };
    for (const f of [this.file, this.bak]) { try { Object.assign(this.d, JSON.parse(readFileSync(f, 'utf8'))); if (f === this.file) copyFileSync(f, this.bak); break; } catch (e) { if (e.code !== 'ENOENT') { console.error('store', f, e.message); try { renameSync(f, f + '.broken-' + Date.now()); } catch { /* nothing to keep */ } } } }
  }
  touch() { this.t ||= setTimeout(() => this.flush(), Math.max(1000, Math.min(10000, (this.took || 0) * 25))); } // a large file is written more rarely: at most 4% of the time
  flush() {
    clearTimeout(this.t); this.t = null; const t0 = performance.now(), tmp = this.file + '.tmp';
    try { const f = openSync(tmp, 'w'), b = Buffer.from(JSON.stringify(this.d)); try { for (let i = 0; i < b.length;) i += writeSync(f, b, i); fsyncSync(f); } finally { closeSync(f); } renameSync(tmp, this.file); if (!this.saved || Date.now() - this.saved > 3600e3) { this.saved = Date.now(); copyFileSync(this.file, this.bak); } } catch (e) { this.fail(e); } this.took = performance.now() - t0;
  }
  line(o) { try { appendFileSync(join(this.dir, 'ledger.jsonl'), JSON.stringify(o) + '\n'); } catch (e) { console.error('ledger', e.message); } } // every movement of diamonds, for ever
}
