import { language, t } from '../i18n.js';
import ah from '../locales/findings/ru-ah.js';
import ip from '../locales/findings/ru-ip.js';
import qz from '../locales/findings/ru-qz.js';

const catalog = { ...ah, ...ip, ...qz };
const evidence = {
  targets: 'Целевые URL',
  missing: 'Отсутствуют',
  hidden_regions: 'Скрытые области',
  urls: 'URL',
  count: 'Количество',
  status: 'Код ответа',
  status_code: 'Код ответа',
  redirect_chain: 'Цепочка редиректов',
  actual: 'Фактическое значение',
  expected: 'Ожидаемое значение',
  length: 'Длина',
  words: 'Число слов',
  word_count: 'Число слов',
  title: 'Заголовок',
  description: 'Описание',
  duplicates: 'Дубликаты',
  links: 'Ссылки',
  images: 'Изображения',
  pages: 'Страницы',
  depth: 'Глубина',
  threshold: 'Порог',
  reason: 'Причина',
  error: 'Ошибка',
  size: 'Размер',
};

function translatedValue(dictionary, source) {
  return dictionary && Object.hasOwn(dictionary, source) ? dictionary[source] : source;
}

/** Present a stored finding in the current locale without changing its data. */
export function findingText(issue) {
  const entry = language === 'ru' && Object.hasOwn(catalog, issue.check_id)
    ? catalog[issue.check_id] : null;
  return {
    title: entry?.title || issue.title,
    why: issue.why_it_matters === 'No rationale provided.'
      ? t(issue.why_it_matters) : translatedValue(entry?.why, issue.why_it_matters),
    fix: translatedValue(entry?.fix, issue.recommended_fix),
  };
}

export function findingEvidenceLabel(key) {
  return language === 'ru' ? translatedValue(evidence, key) : key;
}
