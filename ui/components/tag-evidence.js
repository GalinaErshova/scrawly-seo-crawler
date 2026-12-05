import { t } from '../i18n.js';
import { esc } from './escape.js';

const checks = new Set(['D03', 'D04', 'D09', 'D10', 'D12', 'D13', 'D21']);

export function tagEvidenceTable(issue) {
  const byUrl = issue.evidence?.by_url;
  if (!checks.has(issue.check_id) || !byUrl || typeof byUrl !== 'object') return '';
  const count = ['D12', 'D13'].includes(issue.check_id);
  const headings = issue.check_id === 'D21';
  const columns = ['URL'];
  if (headings) columns.push('Heading', 'Position');
  if (count) columns.push('H1 count');
  else columns.push('Characters', 'Minimum', 'Maximum');
  const bound = value => value === 0 ? t('Disabled') : value ?? '–';
  const rows = Object.entries(byUrl).map(([url, evidence]) => {
    if (!evidence || typeof evidence !== 'object') return '';
    const items = headings ? evidence.headings : [evidence];
    if (!Array.isArray(items)) return '';
    return items.map((item, index) => {
      const cells = [];
      if (headings) cells.push(item.tag, item.position);
      if (count) cells.push(item.count);
      else cells.push(item.chars, bound(item.min_chars), bound(item.max_chars));
      const address = index === 0 ? `<td rowspan="${items.length}" class="mono">${esc(url)}</td>` : '';
      return `<tr>${address}${cells.map(value => `<td>${esc(value ?? '–')}</td>`).join('')}</tr>`;
    }).join('');
  }).join('');
  if (!rows) return '';
  return `<div class="iss-evidence-scroll"><table class="iss-evidence-table">
    <thead><tr>${columns.map(label => `<th scope="col">${esc(t(label))}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}
