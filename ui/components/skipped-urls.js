import { locale, t } from '../i18n.js';
import { esc } from './escape.js';

const reasons = {
  timeout: 'Request timed out',
  connection_error: 'Connection error',
  robots_blocked: 'Blocked by robots.txt',
  external_redirect: 'Redirect outside the site',
  unsupported_content_type: 'Unsupported content type',
  size_limit: 'Response exceeds size limit',
  crawl_error: 'Error processing URL',
  excluded_by_settings: 'Excluded by crawl settings',
  unknown: 'Reason unavailable',
};
const detailLabels = {
  status_code: 'HTTP status',
  robots_status_code: 'robots.txt HTTP status',
  location: 'Redirect destination',
  content_type: 'Content type',
  limit_bytes: 'Size limit (bytes)',
  size_bytes: 'Size (bytes)',
  error: 'Error',
  timeout_seconds: 'Timeout (seconds)',
};

const pageSize = 100;
const formatTime = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'medium' });
const formatNumber = new Intl.NumberFormat(locale);
const reasonLabel = (reason) => t(Object.hasOwn(reasons, reason) ? reasons[reason] : reasons.unknown);
const detailText = (details) => Object.entries(details || {}).map(([key, value]) => {
  const name = Object.hasOwn(detailLabels, key) ? t(detailLabels[key]) : key;
  const shown = key === 'error' && value === 'RobotsUnavailable'
    ? t('Could not read robots.txt')
    : typeof value === 'object' ? JSON.stringify(value) : value;
  return `${name}: ${shown}`;
}).join(' · ');

function attemptTime(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.valueOf())
    ? `<time datetime="${date.toISOString()}">${esc(formatTime.format(date))}</time>` : '—';
}

export class SkippedUrlsView {
  constructor(container, { getData, retry }) {
    this.el = container;
    this.getData = getData;
    this.retry = retry;
    this.crawlId = null;
    this.loadToken = 0;
    this.pendingToken = 0;
    this.pendingOffset = 0;
    this.pendingTotal = null;
    this.skippedOffset = 0;
    this.skippedTotal = 0;
    this.loading = false;
    this.submitting = new Set();
    this.selected = new Set();
    this.rows = [];
    this.active = false;
    this.retryAllowed = false;

    container.innerHTML = `
      <h1>${t('Skipped URLs')}</h1>
      <details class="su-pending" hidden>
        <summary class="su-queue" aria-live="polite"></summary>
        <ul class="su-pending-urls" aria-label="${t('URLs waiting to be crawled')}"></ul>
        <nav class="su-pending-nav" aria-label="${t('Pending URLs pages')}">
          <button type="button" class="btn btn-secondary su-prev">${t('Previous pending URLs')}</button>
          <span class="su-page-range" aria-live="polite"></span>
          <button type="button" class="btn btn-secondary su-next">${t('Next pending URLs')}</button>
        </nav>
        <p class="su-pending-error" role="status" hidden>${t('Could not load pending URLs.')}</p>
      </details>
      <p class="su-no-pending" aria-live="polite" hidden></p>
      <div class="su-toolbar">
        <label>${t('Filter by reason')}
          <select class="su-filter"><option value="">${t('All reasons')}</option></select>
        </label>
        <span class="su-selection" aria-live="polite"></span>
        <button type="button" class="btn btn-primary su-retry" disabled>${t('Retry selected URLs')}</button>
      </div>
      <p class="su-state" role="status" hidden></p>
      <div class="su-table-wrap">
        <table class="stbl su-table" aria-label="${t('Skipped URLs')}">
          <thead><tr>
            <th scope="col"><input type="checkbox" class="su-select-visible" aria-label="${t('Select all visible skipped URLs')}" disabled></th>
            <th scope="col">URL</th>
            <th scope="col">${t('Skip reason')}</th>
            <th scope="col">${t('Last attempt')}</th>
          </tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <nav class="su-skipped-nav" aria-label="${t('Skipped URLs pages')}" hidden>
        <button type="button" class="btn btn-secondary su-skipped-prev">${t('Previous skipped URLs')}</button>
        <span class="su-skipped-range" aria-live="polite"></span>
        <button type="button" class="btn btn-secondary su-skipped-next">${t('Next skipped URLs')}</button>
      </nav>`;
    this.pending = container.querySelector('.su-pending');
    this.pendingList = container.querySelector('.su-pending-urls');
    this.pendingNav = container.querySelector('.su-pending-nav');
    this.pendingError = container.querySelector('.su-pending-error');
    this.pendingPrev = container.querySelector('.su-prev');
    this.pendingNext = container.querySelector('.su-next');
    this.pendingPrev.addEventListener('click', () => this.loadPending(this.pendingOffset - pageSize));
    this.pendingNext.addEventListener('click', () => this.loadPending(this.pendingOffset + pageSize));
    this.filter = container.querySelector('.su-filter');
    this.body = container.querySelector('tbody');
    this.selectVisible = container.querySelector('.su-select-visible');
    this.retryButton = container.querySelector('.su-retry');
    this.skippedNav = container.querySelector('.su-skipped-nav');
    this.skippedPrev = container.querySelector('.su-skipped-prev');
    this.skippedNext = container.querySelector('.su-skipped-next');
    this.skippedPrev.addEventListener('click', () => this.load(this.crawlId, this.skippedOffset - pageSize));
    this.skippedNext.addEventListener('click', () => this.load(this.crawlId, this.skippedOffset + pageSize));
    this.filter.addEventListener('change', () => this.load(this.crawlId, 0));
    this.body.addEventListener('change', (event) => {
      const row = this.rows[Number(event.target.dataset.row)];
      if (row && this.canSelect(row)) this.select(row, event.target.checked);
      this.updateSelection();
    });
    this.selectVisible.addEventListener('change', () => {
      for (const row of this.rows) if (this.canSelect(row)) this.select(row, this.selectVisible.checked);
      this.updateSelection();
    });
    this.retryButton.addEventListener('click', () => this.retrySelected());
  }

  async load(crawlId, offset = this.skippedOffset) {
    const changed = this.crawlId !== crawlId;
    this.crawlId = crawlId;
    const token = ++this.loadToken;
    ++this.pendingToken;
    this.loading = true;
    if (changed) {
      offset = 0;
      this.skippedOffset = 0;
      this.skippedTotal = 0;
      this.pending.open = false;
      this.pendingOffset = 0;
      this.selected.clear();
      this.rows = [];
      this.active = false;
      this.retryAllowed = false;
      this.setPending(null);
      this.renderFilters([]);
      this.renderRows();
    }
    this.setState('Loading skipped URLs…');
    this.updateSelection();
    this.updateSkippedNavigation();
    this.disablePendingNavigation();
    const reason = this.filter.value;
    const data = await this.getData(crawlId, this.pendingOffset, offset, reason);
    if (token !== this.loadToken) return;
    this.loading = false;
    if (!data) {
      this.rows = [];
      this.active = false;
      this.retryAllowed = false;
      this.disablePendingNavigation(false);
      this.renderRows();
      this.updateSkippedNavigation();
      this.setState('Could not load skipped URLs.');
      return;
    }
    const keys = data.reasons || [];
    this.renderFilters(keys);
    if (reason && !keys.includes(reason)) {
      this.load(crawlId, 0);
      return;
    }
    this.skippedTotal = data.skipped_count ?? 0;
    if (offset > 0 && offset >= this.skippedTotal) {
      this.load(crawlId, Math.max(0, Math.floor((this.skippedTotal - 1) / pageSize) * pageSize));
      return;
    }
    this.skippedOffset = offset;
    this.rows = data.skipped || [];
    this.active = Boolean(data.active);
    this.retryAllowed = Boolean(data.retry_allowed);
    this.setPending(data, this.pendingOffset);
    this.renderRows();
    this.updateSkippedNavigation();
    this.setState(this.active ? 'This audit is running.' : '');
  }

  async loadPending(offset) {
    const token = ++this.pendingToken;
    this.disablePendingNavigation();
    this.pendingError.hidden = true;
    const data = await this.getData(this.crawlId, offset, this.skippedOffset, this.filter.value);
    if (token !== this.pendingToken) return;
    if (data) this.setPending(data, offset);
    else {
      this.pendingError.hidden = false;
      this.disablePendingNavigation(false);
    }
  }

  setPending(data, offset = 0) {
    const count = data?.pending_count ?? null;
    const urls = data?.pending_urls ?? [];
    this.pendingTotal = count;
    if (count && offset >= count) {
      this.loadPending(Math.floor((count - 1) / pageSize) * pageSize);
      return;
    }
    this.pendingOffset = count ? offset : 0;
    this.pendingError.hidden = true;
    const label = count == null ? ''
      : t('Waiting to be crawled: {count}', { count: formatNumber.format(count) });
    const empty = this.el.querySelector('.su-no-pending');
    empty.hidden = count !== 0;
    empty.textContent = label;
    this.pending.hidden = !count;
    this.pending.querySelector('summary').textContent = label;
    this.pendingList.replaceChildren(...urls.map(url => {
      const row = document.createElement('li');
      row.textContent = url;
      return row;
    }));
    this.pendingNav.hidden = !count || count <= pageSize;
    this.el.querySelector('.su-page-range').textContent = urls.length
      ? t('{first}–{last} of {total}', {
        first: formatNumber.format(offset + 1),
        last: formatNumber.format(offset + urls.length),
        total: formatNumber.format(count),
      }) : '';
    this.disablePendingNavigation(false);
  }

  disablePendingNavigation(busy = true) {
    this.pendingPrev.disabled = busy || this.pendingOffset === 0;
    this.pendingNext.disabled = busy || this.pendingOffset + pageSize >= this.pendingTotal;
  }

  setState(key) {
    const state = this.el.querySelector('.su-state');
    state.textContent = t(key);
    state.hidden = !key;
  }

  updateSkippedNavigation() {
    this.skippedNav.hidden = this.skippedTotal <= pageSize;
    this.skippedPrev.disabled = this.loading || this.skippedOffset < pageSize;
    this.skippedNext.disabled = this.loading || this.skippedOffset + pageSize >= this.skippedTotal;
    this.el.querySelector('.su-skipped-range').textContent = this.rows.length
      ? t('{first}–{last} of {total}', {
        first: formatNumber.format(this.skippedOffset + 1),
        last: formatNumber.format(this.skippedOffset + this.rows.length),
        total: formatNumber.format(this.skippedTotal),
      }) : '';
  }

  renderFilters(reasons) {
    const previous = this.filter.value;
    const keys = [...reasons];
    keys.sort((a, b) => reasonLabel(a).localeCompare(reasonLabel(b), locale));
    this.filter.replaceChildren(new Option(t('All reasons'), ''),
      ...keys.map(key => new Option(reasonLabel(key), key)));
    if (keys.includes(previous)) this.filter.value = previous;
    this.filter.disabled = !keys.length;
  }

  renderRows() {
    const filter = this.filter.value;
    this.body.innerHTML = this.rows.map((row, index) => {
      const details = detailText(row.details);
      return `<tr>
        <td><input type="checkbox" data-row="${index}" aria-label="${esc(t('Select {url}', { url: row.url }))}"></td>
        <td><span class="su-url mono">${esc(row.url)}</span></td>
        <td>${esc(reasonLabel(row.reason))}
          ${row.retry_pending ? `<small>${t('Queued for retry')}</small>` : ''}
          ${details ? `<small>${esc(details)}</small>` : ''}
        </td>
        <td>${attemptTime(row.attempted_at)}</td>
      </tr>`;
    }).join('') || `<tr><td class="stbl-empty" colspan="4">${t(filter
      ? 'No skipped URLs match this reason.' : 'No skipped URLs.')}</td></tr>`;
    this.updateSelection();
  }

  canSelect(row) {
    return !this.loading && this.retryAllowed && !this.active && !this.submitting.has(this.crawlId) && !row.retry_pending;
  }

  select(row, checked) {
    if (checked) this.selected.add(row.url);
    else this.selected.delete(row.url);
  }

  updateSelection() {
    const eligible = this.rows.filter(row => this.canSelect(row));
    let checked = 0;
    for (const checkbox of this.body.querySelectorAll('input[data-row]')) {
      const row = this.rows[Number(checkbox.dataset.row)];
      checkbox.disabled = !this.canSelect(row);
      checkbox.checked = this.selected.has(row.url);
      if (!checkbox.disabled && checkbox.checked) checked += 1;
    }
    this.selectVisible.disabled = !eligible.length;
    this.selectVisible.checked = eligible.length > 0 && checked === eligible.length;
    this.selectVisible.indeterminate = checked > 0 && checked < eligible.length;
    this.el.querySelector('.su-selection').textContent = this.selected.size
      ? t('Selected: {count}', { count: formatNumber.format(this.selected.size) }) : '';
    this.retryButton.disabled = this.loading || !this.retryAllowed || this.active || !this.selected.size || this.submitting.has(this.crawlId);
  }

  async retrySelected() {
    if (this.retryButton.disabled) return;
    const crawlId = this.crawlId;
    const urls = [...this.selected];
    this.submitting.add(crawlId);
    this.setState('');
    this.updateSelection();
    try {
      const accepted = await this.retry(crawlId, urls);
      if (accepted && this.crawlId === crawlId) this.selected.clear();
    } finally {
      this.submitting.delete(crawlId);
      if (this.crawlId === crawlId) this.updateSelection();
    }
  }
}
