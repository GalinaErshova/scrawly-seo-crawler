import { t } from '../i18n.js';
import './audit-continuation.css';

const DEFAULT_BATCH = 500;

function readAddresses(source) {
  const contents = source.trim();
  if (!contents) return [];
  if (!contents.startsWith('<')) return contents.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

  const sitemap = new DOMParser().parseFromString(contents, 'application/xml');
  const root = sitemap.documentElement;
  if (!root || sitemap.querySelector('parsererror') || sitemap.doctype) {
    throw new Error(t('This sitemap XML could not be read.'));
  }
  if (root.localName === 'sitemapindex') {
    throw new Error(t('This is a sitemap index. Select the child sitemap XML files listed in it.'));
  }
  if (root.localName !== 'urlset') throw new Error(t('The XML must contain a sitemap URL set.'));

  const addresses = [];
  for (const entry of root.children) {
    if (entry.localName !== 'url' || entry.namespaceURI !== root.namespaceURI) continue;
    const loc = [...entry.children].find(child =>
      child.localName === 'loc' && child.namespaceURI === root.namespaceURI);
    if (loc?.textContent.trim()) addresses.push(loc.textContent.trim());
  }
  if (!addresses.length) throw new Error(t('This sitemap does not list any page URLs.'));
  return addresses;
}

function parseAddress(address) {
  let url;
  try { url = new URL(address); } catch { /* show the common validation error */ }
  if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error(t('Enter absolute HTTP or HTTPS addresses, one per line.'));
  }
  return address;
}

export function openAuditContinuation(status, submit) {
  if (document.getElementById('audit-continuation')) return;
  const pending = status.pending ?? 0;
  const saved = status.url_count ?? status.crawled ?? 0;
  const suggested = pending || Math.max(0, (status.discovered ?? 0) - saved) || DEFAULT_BATCH;
  const dialog = document.createElement('dialog');
  dialog.id = 'audit-continuation';
  dialog.className = 'audit-continuation';
  dialog.setAttribute('aria-labelledby', 'audit-continuation-title');
  dialog.innerHTML = `
    <form class="audit-continuation-form">
      <header>
        <h2 id="audit-continuation-title">${t('Continue audit')}</h2>
        <p>${t('The imported URLs will be added to this audit. Scrawly skips pages already saved.')}</p>
        <p data-queued></p>
      </header>
      <label class="audit-continuation-field">
        <span>${t('Sitemap files (optional)')}</span>
        <input name="sitemaps" type="file" accept=".xml,.txt,application/xml,text/xml,text/plain" multiple>
        <small>${t('Choose local sitemap XML files or a plain-text URL list.')}</small>
      </label>
      <label class="audit-continuation-field">
        <span>${t('Page URLs or sitemap XML (optional)')}</span>
        <textarea name="urls" rows="5"></textarea>
        <small>${t('Paste one URL per line, or paste a sitemap URL set. You can leave this empty if the audit has URLs waiting in its queue.')}</small>
      </label>
      <label class="audit-continuation-field audit-continuation-limit">
        <span>${t('Additional page limit')}</span>
        <input name="additional" type="number" min="1" step="1" required>
        <small>${t('The limit applies only to pages added by this continuation.')}</small>
      </label>
      <p class="audit-continuation-error" role="alert" hidden></p>
      <footer>
        <button class="btn btn-secondary" type="button" data-cancel>${t('Cancel')}</button>
        <button class="btn btn-primary" type="submit">${t('Continue audit')}</button>
      </footer>
    </form>`;

  dialog.querySelector('[data-queued]').textContent = pending
    ? t('Queued URLs: {count}', { count: pending })
    : t('This audit has no saved queue. Add the remaining URLs to continue.');
  const form = dialog.querySelector('form');
  const cancel = form.querySelector('[data-cancel]');
  const submitButton = form.querySelector('[type="submit"]');
  const error = form.querySelector('[role="alert"]');
  form.elements.additional.value = suggested;
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('cancel', (event) => {
    if (submitButton.disabled) event.preventDefault();
  });
  cancel.addEventListener('click', () => dialog.close());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    submitButton.disabled = cancel.disabled = true;
    error.hidden = true;
    try {
      const additionalPages = form.elements.additional.valueAsNumber;
      if (!Number.isSafeInteger(additionalPages) || additionalPages < 1) {
        throw new Error(t('Enter a positive whole number for the additional page limit.'));
      }
      const sources = [form.elements.urls.value];
      for (const file of form.elements.sitemaps.files) sources.push(await file.text());
      const urls = [...new Set(sources.flatMap(readAddresses).map(parseAddress))];
      if (!pending && !urls.length) throw new Error(t('Add a sitemap file or paste page URLs first.'));
      await submit({ urls, additional_pages: additionalPages });
      dialog.close();
    } catch (failure) {
      error.textContent = failure?.message || t('Could not continue the audit.');
      error.hidden = false;
    } finally {
      submitButton.disabled = cancel.disabled = false;
    }
  });
  document.body.appendChild(dialog);
  dialog.showModal();
}
