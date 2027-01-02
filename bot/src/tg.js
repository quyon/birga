// Telegram over plain fetch: a queue for each chat (Telegram allows about 20 messages a minute in a group), retries, long polling.
const sleep = ms => new Promise(r => setTimeout(r, ms));
export class Tg {
  constructor(token, base = 'https://api.telegram.org') { this.url = `${base}/bot${token}/`; this.q = new Map(); }
  async raw(method, body = {}, timeout = 20000) {
    const r = await fetch(this.url + method, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout) });
    return r.json();
  }
  async call(method, body, tries = 4) {
    for (let i = 0; ; i++) {
      let j; try { j = await this.raw(method, body); } catch (e) { if (i >= tries) { console.error(method, 'network', e.name); return null; } await sleep(700 * (i + 1)); continue; }
      if (j.ok) return j.result; const wait = j.parameters?.retry_after;
      if (wait && i < tries) { await sleep(wait * 1000 + 200); continue; }
      if (j.error_code >= 500 && i < tries) { await sleep(900 * (i + 1)); continue; }
      if (/style/i.test(j.description || '') && body.reply_markup && i < tries) { for (const row of body.reply_markup.inline_keyboard) for (const b of row) delete b.style; continue; } // an older server
      if (!/not modified|query is too old|message to edit not found|message can't be edited/.test(j.description || '')) console.error(method, j.error_code, j.description);
      return { error: j.description || 'error', code: j.error_code, to: j.parameters?.migrate_to_chat_id };
    }
  }
  async file(method, fields, name, bytes) { // a picture has to be sent as a file, not as a link
    try { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.set(k, String(v)); f.set(name, new Blob([bytes], { type: 'image/jpeg' }), name + '.jpg'); const j = await (await fetch(this.url + method, { method: 'POST', body: f, signal: AbortSignal.timeout(30000) })).json(); if (!j.ok) console.error(method, j.error_code, j.description); return j.ok ? j.result : { error: j.description || 'error', code: j.error_code }; } catch (e) { console.error(method, e.name); return { error: e.name }; }
  }
  // one after another inside a chat, so messages never come out of order
  chat(id, method, body) { const p = (this.q.get(id) || Promise.resolve()).then(() => this.call(method, body)).catch(e => { console.error(method, e.message); return null; }); this.q.set(id, p); p.finally(() => { if (this.q.get(id) === p) this.q.delete(id); }); return p; }
  send(id, text, kb, extra) { return this.chat(id, 'sendMessage', { chat_id: id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}), ...extra }); }
  edit(id, mid, text, kb) { return this.chat(id, 'editMessageText', { chat_id: id, message_id: mid, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: kb || [] } }); }
  pop(qid, text, alert = false, url) { return this.call('answerCallbackQuery', { callback_query_id: qid, ...(url ? { url } : { text: [...(text || '')].slice(0, 200).join(''), show_alert: alert }) }, 1); }
}
