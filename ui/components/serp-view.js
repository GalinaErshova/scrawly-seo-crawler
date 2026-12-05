import { t } from '../i18n.js';
// ui/components/serp-view.js
// Titles & descriptions. Two lenses on the same text:
//   1. Google display: measured in pixels (Google cuts on render width, not
//      character count), so titles that fit get clicked.
//   2. AI context: your description is the first thing an AI assistant reads
//      about a page, so it needs real detail to understand and recommend you.
// "Write with AI" reads the live page and drafts a stronger title + description.

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pathOf = (u) => { try { return new URL(u).pathname || '/'; } catch { return u; } };

function rangeNote(below, above) {
  if (below) return t('Below the minimum in this audit profile.');
  if (above) return t('Above the maximum in this audit profile.');
  return '';
}

function titleOutside(r) { return r.title_below_min || r.title_above_max; }
function descriptionOutside(r) { return r.desc_below_min || r.desc_above_max; }

export class SerpView {
  constructor(container, apiBase) {
    this.el = container;
    this.api = apiBase;
    this.rows = [];
    this.summary = {};
    this.filter = 'all';
    this.crawlId = null;
    this._shell();
  }

  _shell() {
    this.el.innerHTML = `
      <h1 style="margin-bottom:4px;">${t("Titles & descriptions")}</h1>
      <p style="margin-bottom:var(--space-3); max-width:70ch;">
        ${t("Compare lengths with the audit profile and preview the title width. Search results can vary by query and device.")} ${t("Use Write with AI to draft a stronger version from the page's own content.")}</p>
      <div class="srp-stats"></div>
      <div class="srp-filters"></div>
      <div class="srp-list"></div>`;
  }

  async load(crawlId) {
    if (!crawlId) return;
    if (this.crawlId === crawlId && this.rows.length) { this._render(); return; }
    try {
      const r = await fetch(`${this.api}/serp/preview`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crawl_id: crawlId }),
      });
      const d = await r.json();
      this.rows = d.rows || [];
      this._recount();
      this.crawlId = crawlId;
      // Group pages needing attention first, sorted once so an
      // edit re-measures in place instead of reshuffling the list under you.
      this.rows.sort((a, b) => this._score(b) - this._score(a));
    } catch { this.rows = []; this.summary = {}; }
    this._render();
  }

  _score(r) {
    return Number(Boolean(titleOutside(r))) + Number(Boolean(descriptionOutside(r)))
      + Number(!r.title_chars) + Number(!r.desc_chars);
  }

  /** Recount the summary chips from the current (possibly edited) rows. */
  _recount() {
    this.summary = {
      total: this.rows.length,
      titles_outside: this.rows.filter(titleOutside).length,
      descriptions_outside: this.rows.filter(descriptionOutside).length,
    };
  }

  /** Re-measure one edited snippet server-side (same engine as the crawl). */
  async _remeasure(i, title, description) {
    const cur = this.rows[i] || {};
    if (title === (cur.title || '') && description === (cur.description || '')) return;
    try {
      const r = await fetch(`${this.api}/serp/preview`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crawl_id: this.crawlId, rows: [{ url: cur.url, title, description }] }),
      });
      const d = await r.json();
      if (d.rows?.[0]) {
        // Re-rendering rebuilds every card; keep whatever the person is typing
        // right now (often the next field) instead of wiping it.
        const editing = this._activeEdit();
        this.rows[i] = d.rows[0];
        this._recount();
        this._render();
        this._restoreEdit(editing);
      }
    } catch { /* keep the previous measurement */ }
  }

  _activeEdit() {
    const a = document.activeElement;
    if (!a || !this.el.contains(a) || !a.classList.contains('srp-in')) return null;
    const card = a.closest('.srp-card');
    if (!card) return null;
    return {
      i: card.dataset.i, field: a.classList.contains('srp-title') ? '.srp-title' : '.srp-desc',
      value: a.value, start: a.selectionStart, end: a.selectionEnd,
    };
  }

  _restoreEdit(k) {
    if (!k) return;
    const el = this.el.querySelector(`.srp-card[data-i="${k.i}"] ${k.field}`);
    if (!el) return;
    el.value = k.value;
    el.focus();
    try { el.setSelectionRange(k.start, k.end); } catch { /* not a text field */ }
  }

  /** Read the live page and let AI draft a better title + description. */
  async _generate(i) {
    const card = this.el.querySelector(`.srp-card[data-i="${i}"]`);
    const btn = card?.querySelector('.srp-ai');
    const errEl = card?.querySelector('.srp-ai-err');
    if (errEl) errEl.textContent = '';
    if (btn) { btn.disabled = true; btn.textContent = t("Writing…"); }
    try {
      const r = await fetch(`${this.api}/serp/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crawl_id: this.crawlId, url: this.rows[i].url }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        const detail = d.detail;
        throw new Error((detail && detail.message) || (typeof detail === 'string' ? detail : t("Could not write this one.")));
      }
      this.rows[i] = d;   // the endpoint returns a fully measured row
      this._recount();
      this._render();
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = t("✨ Write with AI"); }
      if (errEl) errEl.textContent = e.message;
    }
  }

  _render() {
    const s = this.summary;
    const chip = (label, v, cls = '') => `<span class="chip-stat ${cls}">${v ?? 0}<small>${t(label)}</small></span>`;
    this.el.querySelector('.srp-stats').innerHTML =
      chip('pages', s.total) +
      chip('titles outside profile range', s.titles_outside, s.titles_outside ? 'warn' : '') +
      chip('descriptions outside profile range', s.descriptions_outside, s.descriptions_outside ? 'warn' : '');

    const counts = {
      all: this.rows.length,
      attention: this.rows.filter(r => this._score(r) > 0).length,
    };
    this.el.querySelector('.srp-filters').innerHTML = ['all', 'attention']
      .map(f => `<button class="pill${f === this.filter ? ' active' : ''}${f === 'attention' && counts.attention ? ' danger' : ''}" data-f="${f}">
        ${f === 'all' ? t("All pages") : t("Needs attention")} <span class="pill-n">${counts[f]}</span></button>`).join('');
    this.el.querySelectorAll('.srp-filters .pill').forEach(b => b.addEventListener('click', () => {
      this.filter = b.dataset.f; this._render();
    }));

    // Order is fixed at load (weakest first) so editing never reshuffles the list.
    let rows = this.rows.map((r, i) => ({ r, i }));
    if (this.filter === 'attention') rows = rows.filter(({ r }) => this._score(r) > 0);

    const bar = (px, limit, bad) => {
      const pct = Math.min(100, (px / limit) * 100);
      return `<div class="srp-bar"><i style="width:${pct}%" class="${bad ? 'bad' : ''}"></i>
        <span class="srp-px ${bad ? 'bad' : ''}">${px}/${limit}px</span></div>`;
    };

    this.el.querySelector('.srp-list').innerHTML = rows.length ? rows.map(({ r, i }) => `
      <div class="srp-card${r.ai_generated ? ' srp-ai-done' : ''}" data-i="${i}">
        <div class="srp-card-top">
          <div class="srp-url mono">${esc(pathOf(r.url))}</div>
          ${r.ai_generated ? `<span class="srp-ai-tag">${t("✨ AI draft")}</span>` : ''}
        </div>
        <div class="srp-field">
          <label>${t("Title")} <span class="srp-chars">${t("{count} characters", { count: r.title_chars })}</span></label>
          <input class="srp-in srp-title ${titleOutside(r) ? 'warn' : ''}" value="${esc(r.title)}">
          ${bar(r.title_px, r.title_limit_px, r.title_truncated)}
          <div class="srp-note">${r.title_chars ? rangeNote(r.title_below_min, r.title_above_max) : t("No title found")}
            ${r.title_truncated ? t("The title may be shortened at this preview width.") : ''}</div>
        </div>
        <div class="srp-field">
          <label>${t("Description")} <span class="srp-chars">${t("{count} characters", { count: r.desc_chars })}</span></label>
          <textarea class="srp-in srp-desc ${descriptionOutside(r) ? 'warn' : ''}" rows="3">${esc(r.description)}</textarea>
          <div class="srp-note">${r.desc_chars ? rangeNote(r.desc_below_min, r.desc_above_max) : t("No meta description found for this page.")}</div>
        </div>
        <div class="srp-actions">
          <button class="srp-ai" type="button">${t("✨ Write with AI")}</button>
          <span class="srp-ai-err"></span>
        </div>
      </div>`).join('')
      : `<p style="color:var(--text-secondary);">${this.rows.length
          ? t("Every page looks good.")
          : t("No pages to show for this audit yet.")}</p>`;

    // Re-measure on blur; wire the AI writer.
    this.el.querySelectorAll('.srp-card').forEach(card => {
      const i = Number(card.dataset.i);
      const t = card.querySelector('.srp-title'), d = card.querySelector('.srp-desc');
      const fire = () => this._remeasure(i, t.value, d.value);
      t.addEventListener('blur', fire);
      d.addEventListener('blur', fire);
      card.querySelector('.srp-ai')?.addEventListener('click', () => this._generate(i));
    });
  }
}
