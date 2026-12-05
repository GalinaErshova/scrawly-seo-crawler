import { t } from '../i18n.js';
// ui/components/crawl-console.js
// A persistent, global live-crawl console. Mounted once at app root (outside the
// view sections) so it survives navigation between screens. Streams real crawl
// discovery: progress, counts, speed, status tally, in-flight URLs, and a live
// feed of pages as they're crawled.
import { esc } from './escape.js';
import { toast } from './toast.js';

const STATUS_CLASS = (code) => {
  if (!code) return 'err';
  if (code >= 500) return 's5';
  if (code >= 400) return 's4';
  if (code >= 300) return 's3';
  return 's2';
};
const hostOf = (u) => { try { return new URL(u).host; } catch { return u; } };
const pathOf = (u) => { try { const x = new URL(u); return (x.pathname + x.search) || '/'; } catch { return u; } };

export function formatCrawlProgress(status) {
  if (status.discovered == null) return t("{count} pages", { count: status.url_count ?? 0 });
  const progress = isLimitReached(status)
    ? t('{saved} saved · {discovered} discovered', {
      saved: status.url_count ?? 0, discovered: status.discovered,
    })
    : t("{processed} processed · {discovered} discovered", {
      processed: status.processed ?? status.crawled ?? status.url_count ?? 0,
      discovered: status.discovered,
    });
  return status.pending ? `${progress} · ${t('Queued URLs: {count}', { count: status.pending })}` : progress;
}

export function canExtendAudit(status) {
  return status?.extendable ?? status?.phase === 'limited';
}

export function isLimitReached(status) {
  return status?.limit_reached ?? status?.phase === 'limited';
}

export function isPartialCrawl(status) {
  return Boolean(isLimitReached(status) || status?.resumable || (status?.phase
    && !['legacy', 'complete'].includes(status.phase)));
}

export class CrawlConsole {
  constructor(apiBase, { onView, onResume, onExtend, onStopped } = {}) {
    this.apiBase = apiBase;
    this.onView = onView || (() => {});
    this.onResume = onResume || (() => {});
    this.onExtend = onExtend || (() => {});
    this.onStopped = onStopped || (() => {});
    this.crawlId = null;
    this.timer = null;
    this.done = false;
    this._mount();
  }

  _mount() {
    const el = document.createElement('div');
    el.id = 'crawl-console';
    el.className = 'cc hidden';
    el.innerHTML = `
      <button class="cc-pill" type="button" aria-label="${t("Show crawl console")}">
        <span class="cc-pill-dot"></span>
        <span class="cc-pill-label">${t("Crawling")}</span>
        <span class="cc-pill-pct">0%</span>
      </button>
      <div class="cc-panel" role="dialog" aria-label="${t("Live crawl console")}">
        <header class="cc-head">
          <div class="cc-head-main">
            <span class="cc-live"><span class="cc-live-dot"></span> ${t("LIVE")}</span>
            <span class="cc-target">${t("Crawl")}</span>
          </div>
          <div class="cc-head-actions">
            <button class="cc-min" type="button" title="${t("Minimize")}" aria-label="${t("Minimize")}">–</button>
            <button class="cc-close" type="button" title="${t("Hide")}" aria-label="${t("Hide")}">✕</button>
          </div>
        </header>

        <div class="cc-phase"><span class="cc-phase-label">${t("Starting…")}</span><span class="cc-elapsed"></span></div>
        <div class="cc-bar"><div class="cc-bar-fill" style="width:0%"></div></div>

        <div class="cc-metrics">
          <div class="cc-metric"><div class="cc-metric-val" data-k="processed">0</div><div class="cc-metric-label">${t("Processed")}</div></div>
          <div class="cc-metric"><div class="cc-metric-val" data-k="discovered">0</div><div class="cc-metric-label">${t("Discovered")}</div></div>
          <div class="cc-metric"><div class="cc-metric-val" data-k="queue">0</div><div class="cc-metric-label">${t("Queued")}</div></div>
          <div class="cc-metric"><div class="cc-metric-val" data-k="pps">0</div><div class="cc-metric-label">${t("Pages/s")}</div></div>
        </div>

        <div class="cc-tally"></div>

        <div class="cc-section-label">${t("Now crawling")}</div>
        <ul class="cc-active"></ul>

        <div class="cc-section-label">${t("Recently crawled")}</div>
        <ul class="cc-recent"></ul>

        <div class="cc-done hidden">
          <div class="cc-done-check">✓</div>
          <div class="cc-done-text">${t("Crawl complete")}</div>
        </div>
        <div class="cc-actions" hidden>
          <button class="cc-view btn btn-secondary" type="button">${t("View saved pages")}</button>
          <button class="cc-resume btn btn-primary" type="button">${t("Resume audit")}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    const $ = (s) => el.querySelector(s);
    $('.cc-min').addEventListener('click', () => this._setMin(true));
    $('.cc-close').addEventListener('click', () => this.hide());
    $('.cc-pill').addEventListener('click', () => this._setMin(false));
    $('.cc-view').addEventListener('click', () => { this.onView(this.crawlId, this.partial); this.hide(); });
    $('.cc-resume').addEventListener('click', (e) => {
      if (canExtendAudit(this.status)) this.onExtend(this.crawlId, this.status);
      else this.onResume(this.crawlId, e.currentTarget);
    });
  }

  start(crawlId, onComplete) {
    this.crawlId = crawlId;
    this.done = false;
    // Optional per-run completion hook (e.g. the public window auto-advances to
    // results). Cleared each start so a normal crawl doesn't inherit it.
    this._onComplete = onComplete || null;
    this._unknown = 0;
    this._pollToken = (this._pollToken ?? 0) + 1;
    this.partial = true;
    this.el.classList.remove('hidden');
    this._setMin(false);
    this.el.querySelector('.cc-done').classList.add('hidden');
    this.el.querySelector('.cc-panel').classList.remove('cc-complete');
    this.el.querySelector('.cc-actions').hidden = true;
    this.el.querySelector('.cc-pill-label').textContent = t("Crawling");
    this.el.querySelector('.cc-target').textContent = t("Crawl");
    this._render({ status: 'Starting…' });
    if (this.timer) clearTimeout(this.timer);
    this._poll();
  }

  // Closing the panel only hides it: a running crawl keeps being tracked so its
  // results still open (and the completion hook still fires) when it finishes.
  hide() {
    this.el.classList.add('hidden');
    if (this.done && this.timer) { clearTimeout(this.timer); this.timer = null; }
  }

  _setMin(min) { this.el.classList.toggle('cc-min-on', min); }

  async _poll() {
    if (this.crawlId == null) return;
    const token = this._pollToken;
    try {
      const response = await fetch(`${this.apiBase}/audit/status/${this.crawlId}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const s = await response.json();
      if (token !== this._pollToken) return;
      this._render(s);
      if (s.phase === 'limited') { this.done = true; this._renderLimited(); return; }
      const done = s.phase === 'complete' || s.status === 'Complete' || s.progress >= 100;
      const failed = s.phase === 'failed' || (s.status || '').startsWith('Failed');
      if (done && !this.done) { this.done = true; this._renderDone(); return; }
      if (failed || s.phase === 'interrupted') { this.done = true; this._renderStopped(s); return; }
      // "Unknown" means the engine isn't tracking this crawl (e.g. the app was
      // restarted mid-crawl). Give it a few seconds, then say so instead of
      // spinning forever.
      this._unknown = s.status === 'Unknown' ? (this._unknown || 0) + 1 : 0;
      if (this._unknown >= 12) { this.done = true; this._renderStopped(s); return; }
      if (!done) this.timer = setTimeout(() => this._poll(), 700);
    } catch (e) {
      if (token === this._pollToken) this.timer = setTimeout(() => this._poll(), 1500);
    }
  }

  _render(s) {
    this.status = s;
    const el = this.el, $ = (q) => el.querySelector(q);
    const pct = Math.max(0, Math.min(100, s.progress || 0));
    $('.cc-bar-fill').style.width = pct + '%';
    $('.cc-pill-pct').textContent = pct + '%';
    if (s.target) $('.cc-target').textContent = hostOf(s.target);

    const phaseLabel = {
      crawl: 'Finding and crawling pages', enrich: 'Adding Google data',
      store: 'Saving results', audit: 'Checking your pages',
      complete: 'Complete', failed: 'Crawl stopped', interrupted: 'Crawl interrupted',
      limited: 'Page limit reached',
      agentic: 'Checking AI-agent readiness…',
    }[s.phase] || (s.status === 'Unknown' ? 'Waiting…' : (s.status || ''));
    $('.cc-phase-label').textContent = t(phaseLabel);
    $('.cc-elapsed').textContent = s.elapsed_s != null ? t("{seconds}s", { seconds: s.elapsed_s }) : '';

    const set = (k, v) => { const n = el.querySelector(`[data-k="${k}"]`); if (n) n.textContent = v; };
    set('processed', s.processed ?? s.crawled ?? 0);
    set('discovered', s.discovered ?? 0);
    set('queue', s.pending ?? s.queue ?? 0);
    set('pps', s.pages_per_sec ?? 0);
    this._setActions((s.url_count ?? s.crawled ?? 0) > 0, s.resumable === true, canExtendAudit(s));

    // Status tally chips
    const tally = s.status_tally || {};
    const order = [['2xx', 's2'], ['3xx', 's3'], ['4xx', 's4'], ['5xx', 's5'], ['err', 'err']];
    $('.cc-tally').innerHTML = order
      .filter(([k]) => tally[k])
      .map(([k, cls]) => `<span class="cc-chip cc-${cls}">${tally[k]} ${t(k)}</span>`)
      .join('') || `<span class="cc-chip cc-muted">${t("no responses yet")}</span>`;

    // Now crawling (in-flight)
    const active = s.active || [];
    $('.cc-active').innerHTML = active.length
      ? active.slice(0, 8).map(u =>
          `<li class="cc-active-item"><span class="cc-spin"></span><span class="cc-url mono">${esc(pathOf(u))}</span></li>`).join('')
      : `<li class="cc-empty">${t("idle…")}</li>`;

    // Recent feed (newest first), staggered entrance
    const recent = s.recent || [];
    $('.cc-recent').innerHTML = recent.slice(0, 12).map((r, i) =>
      `<li class="cc-recent-item" style="--i:${i}">
         <span class="cc-code cc-${STATUS_CLASS(r.status)}">${esc(r.status || ' - ')}</span>
         <span class="cc-url mono" title="${esc(r.url)}">${esc(pathOf(r.url))}</span>
         <span class="cc-depth" title="${t("Clicks from the start page")}">${t("depth {depth}", { depth: esc(r.depth) })}</span>
       </li>`).join('') || `<li class="cc-empty">${t("waiting for first page…")}</li>`;
  }

  _renderDone() {
    const el = this.el;
    el.querySelector('.cc-bar-fill').style.width = '100%';
    el.querySelector('.cc-panel').classList.add('cc-complete');
    el.querySelector('.cc-done').classList.remove('hidden');
    el.querySelector('.cc-phase-label').textContent = t("Complete");
    el.querySelector('.cc-pill-label').textContent = t("Complete");
    this.partial = false;
    this._setActions(true, false, canExtendAudit(this.status));
    this._setMin(false);
    toast.show(t("Crawl complete. Your results are ready."), 'success');
    if (this._onComplete) { const cb = this._onComplete; this._onComplete = null; cb(this.crawlId); }
  }

  _setActions(view, resume, extend = false) {
    const actions = this.el.querySelector('.cc-actions');
    const viewButton = actions.querySelector('.cc-view');
    viewButton.textContent = this.partial ? t("View saved pages") : t("View results →");
    viewButton.hidden = !view;
    const continueButton = actions.querySelector('.cc-resume');
    continueButton.textContent = t(extend ? 'Continue audit' : 'Resume audit');
    continueButton.hidden = !resume && !extend;
    actions.hidden = !view && !resume && !extend;
  }

  _renderLimited() {
    this.el.querySelector('.cc-pill-label').textContent = t('Page limit reached');
    this.onStopped(this.crawlId);
    toast.show(t('Page limit reached. You can continue this audit.'), 'info');
  }

  _renderStopped(s) {
    const el = this.el;
    el.querySelector('.cc-phase-label').textContent = t("Crawl interrupted");
    el.querySelector('.cc-pill-label').textContent = t("Interrupted");
    this.onStopped(this.crawlId);
    toast.show(s.resumable ? t("The crawl stopped. You can resume this audit.")
      : t("The crawl stopped before the audit completed."), 'warning');
  }
}
