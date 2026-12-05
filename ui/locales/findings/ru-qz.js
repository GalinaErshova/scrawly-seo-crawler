export default {
  "Q01": {
    "title": "У интерактивного элемента нет доступного имени",
    "why": {
      "Fails agentic a11y tree + screen readers": "Экранные дикторы и ИИ-агенты не могут определить назначение элемента."
    },
    "fix": {
      "Provide text content or aria-label for interactive elements.": "Добавьте текст или атрибут aria-label к интерактивным элементам."
    }
  },
  "Q02": {
    "title": "Некорректные или неподдерживаемые атрибуты ARIA",
    "why": {
      "Breaks a11y tree (fails agentic audit)": "Структура дерева доступности нарушается, и проверка для ИИ-агентов не проходит."
    },
    "fix": {
      "Use valid ARIA attributes.": "Используйте допустимые атрибуты ARIA."
    }
  },
  "Q03": {
    "title": "Поле формы без связанной подписи",
    "why": {
      "Agents/screen readers can't operate": "ИИ-агенты и пользователи экранных дикторов не могут надёжно работать с полем."
    },
    "fix": {
      "Add <label> elements or aria-label attributes to form fields.": "Свяжите поля с элементами <label> или задайте атрибуты aria-label."
    }
  },
  "Q04": {
    "title": "Недостаточный цветовой контраст",
    "why": {
      "WCAG fail": "Контраст не соответствует требованиям WCAG."
    },
    "fix": {
      "Increase text/background contrast to meet WCAG AA (4.5:1).": "Увеличьте контраст между текстом и фоном до уровня WCAG AA (4,5:1)."
    }
  },
  "Q05": {
    "title": "Интерактивный элемент скрыт из дерева доступности",
    "why": {
      "Agent can't perceive actionable element": "ИИ-агент не может обнаружить элемент, с которым можно взаимодействовать."
    },
    "fix": {
      "Remove aria-hidden from interactive elements or make them non-interactive.": "Уберите aria-hidden с интерактивных элементов или отключите возможность взаимодействия с ними."
    }
  },
  "Q06": {
    "title": "Неверная вложенность ролей и элементов",
    "why": {
      "Machine misreads structure": "Программы неверно интерпретируют структуру страницы."
    },
    "fix": {
      "Ensure proper ARIA role nesting.": "Соблюдайте правила вложенности ролей ARIA."
    }
  },
  "Q07": {
    "title": "Не указан язык документа",
    "why": {
      "a11y + international": "Язык нужен вспомогательным технологиям и пользователям из разных регионов."
    },
    "fix": {
      "Add lang attribute to <html> tag.": "Добавьте атрибут lang к тегу <html>."
    }
  },
  "Q08": {
    "title": "Несемантическая разметка интерактивных элементов",
    "why": {
      "Agents/AT can't identify actions": "ИИ-агенты и вспомогательные технологии не распознают доступные действия."
    },
    "fix": {
      "Use <button> for interactive elements or add role='button' and tabindex.": "Замените такие элементы на <button> или добавьте role='button' и tabindex."
    }
  },
  "Q09": {
    "title": "Нет ссылок для пропуска блоков или областей навигации",
    "why": {
      "Navigation structure": "Без них сложнее ориентироваться на странице."
    },
    "fix": {
      "Add semantic landmark regions like <main> and <nav>.": "Добавьте семантические области, например <main> и <nav>."
    }
  },
  "R01": {
    "title": "В robots.txt заблокированы роботы для обучения ИИ (GPTBot, ClaudeBot, CCBot, Google-Extended)",
    "why": {
      "Excluded from AI training/knowledge (a *choice*, but flag it)": "Эти роботы не смогут использовать контент для обучения ИИ. Блокировка может быть сознательным решением."
    },
    "fix": {
      "Review if blocking AI training bots is intentional.": "Проверьте, намеренно ли заблокированы роботы для обучения ИИ."
    }
  },
  "R02": {
    "title": "Заблокированы роботы ИИ-поиска (OAI-SearchBot, Claude-SearchBot, PerplexityBot)",
    "why": {
      "Excluded from AI search answers → visibility loss": "Сайт может потерять видимость в ответах ИИ-поиска."
    },
    "fix": {
      "Unblock AI search bots to retain visibility in generative search.": "Разрешите обход роботам ИИ-поиска, если хотите сохранить видимость в генеративном поиске."
    }
  },
  "R03": {
    "title": "Заблокированы ИИ-агенты, загружающие страницы по запросу пользователя (ChatGPT-User, Claude-User, Perplexity-User)",
    "why": {
      "Users can't pull your page into AI": "Пользователи не смогут загрузить страницу в ИИ-ассистент для анализа."
    },
    "fix": {
      "Allow AI user-fetch agents.": "Разрешите ИИ-агентам загружать страницы по запросам пользователей."
    }
  },
  "R04": {
    "title": "CDN или WAF, например Cloudflare, блокирует ИИ-роботов",
    "why": {
      "AI traffic 403'd despite robots.txt allow": "ИИ-роботы получают HTTP 403, хотя обход разрешён в robots.txt."
    }
  },
  "R05": {
    "title": "Основной контент отрисовывается на стороне клиента",
    "why": {
      "AI can't read content": "ИИ-роботы, которые не выполняют JavaScript, не увидят этот контент."
    },
    "fix": {
      "Implement server-side rendering or dynamic rendering for bots.": "Настройте серверную отрисовку или отдавайте роботам предварительно отрисованный HTML."
    }
  },
  "R06": {
    "title": "Контент доступен только после входа, оплаты или действия на странице",
    "why": {
      "Invisible to AI": "ИИ-роботы не видят закрытый контент."
    },
    "fix": {
      "Use flexible sampling or make key content public.": "Откройте ключевой контент или предоставьте публичный предпросмотр части материала."
    }
  },
  "R07": {
    "title": "В начале страницы нет краткого прямого ответа",
    "why": {
      "Lower extraction/citation odds": "ИИ сложнее выделить и процитировать нужный фрагмент."
    },
    "fix": {
      "Open with a concise direct-answer paragraph before the first heading.": "Перед первым заголовком дайте краткий прямой ответ в отдельном абзаце."
    }
  },
  "R08": {
    "title": "Слабая иерархия заголовков, разделы трудно просматривать",
    "why": {
      "Harder to extract passages": "Сложнее извлекать отдельные смысловые фрагменты."
    },
    "fix": {
      "Break long content into scannable H2/H3 sections (one topic each).": "Разбейте длинный текст на разделы H2 и H3. В каждом разделе раскрывайте одну тему."
    }
  },
  "R09": {
    "title": "Нет автора или даты публикации и обновления",
    "why": {
      "AI favors sourced, recent content": "ИИ чаще выбирает свежие материалы с указанием источника."
    },
    "fix": {
      "Add author and publish/modify date signals.": "Укажите автора и даты публикации и обновления."
    }
  },
  "R10": {
    "title": "Недостаточно сведений об организации или сайте в разметке",
    "why": {
      "AI can't confirm entity for citation": "ИИ сложнее определить, какой источник следует процитировать."
    },
    "fix": {
      "Add Organization or Website structured data.": "Добавьте структурированные данные Organization или Website."
    }
  },
  "R11": {
    "title": "Доступ Google-Agent и Google-Extended настроен без явного правила",
    "why": {
      "Uncontrolled AI-agent posture": "Нет явного решения о доступе агентов Google к контенту."
    },
    "fix": {
      "Explicitly allow or block Google-Extended.": "Явно разрешите или запретите доступ Google-Extended."
    }
  },
  "R12": {
    "title": "Собственные данные сайта не представлены в структурированном виде",
    "why": {
      "Misses ~44% first-party citation share": "Правило указывает на потенциальную потерю цитирований собственных данных сайта (около 44 %)."
    },
    "fix": {
      "Add FAQPage, Product, or pricing schema.": "Добавьте подходящую структурированную разметку для FAQPage, Product или цен."
    }
  },
  "R13": {
    "title": "Текст трудно читать",
    "why": {
      "Dense, hard-to-parse prose lowers comprehension for readers and passage extraction for AI answer engines.": "Сложные формулировки затрудняют понимание текста и извлечение фрагментов ИИ-поиском.",
      "Dense prose lowers comprehension and AI passage extraction.": "Плотный текст сложнее читать, а ИИ труднее извлекать из него фрагменты."
    },
    "fix": {
      "Shorten sentences, simplify wording; target a Flesch score of 60+ (plain English).": "Сократите предложения и упростите формулировки. Для английского текста ориентируйтесь на оценку Флеша от 60."
    }
  },
  "S01": {
    "title": "В корне сайта отсутствует llms.txt",
    "why": {
      "Lighthouse informational; curated AI index absent": "Информационная проверка Lighthouse. Файл со списком материалов для ИИ отсутствует."
    }
  },
  "S02": {
    "title": "В llms.txt нет H1, достаточного описания или ссылок",
    "why": {
      "Fails Lighthouse llms.txt sub-checks": "Файл не проходит дополнительные проверки Lighthouse для llms.txt."
    },
    "fix": {
      "Ensure llms.txt has a primary H1, adequate content, and links.": "Добавьте в llms.txt главный заголовок H1, достаточно информации и ссылки."
    }
  },
  "S03": {
    "title": "В llms.txt слишком много неупорядоченных ссылок (800–1200)",
    "why": {
      "Low-signal; aim 20–50 high-value links": "Полезные материалы трудно выделить. Ориентир — 20–50 важных ссылок."
    },
    "fix": {
      "Reduce links in llms.txt to high-value curated list.": "Оставьте в llms.txt отобранные ссылки на наиболее полезные материалы."
    }
  },
  "S04": {
    "title": "Нет необязательного файла llms-full.txt для сайта с большой документацией",
    "why": {
      "Full-content AI index missing": "Полный текст документации не собран в отдельном файле для ИИ."
    },
    "fix": {
      "Consider adding llms-full.txt for large-doc sites.": "Если на сайте много документации, рассмотрите возможность добавить llms-full.txt."
    }
  },
  "S05": {
    "title": "В дереве доступности не хватает названий и подписей для ИИ-агентов",
    "why": {
      "Agents can't identify interactive elements (fails agentic audit)": "ИИ-агенты не распознают интерактивные элементы, поэтому проверка не проходит."
    },
    "fix": {
      "Provide text content or aria-label for interactive elements.": "Добавьте текст или атрибут aria-label к интерактивным элементам."
    }
  },
  "S06": {
    "title": "Нарушена структура дерева доступности: роли или связи",
    "why": {
      "Agents misread page structure": "ИИ-агенты неверно интерпретируют структуру страницы."
    },
    "fix": {
      "Ensure proper ARIA role nesting.": "Соблюдайте правила вложенности ролей ARIA."
    }
  },
  "S07": {
    "title": "Интерактивные элементы не видны в дереве доступности",
    "why": {
      "Agent can't act on them": "ИИ-агенты не могут взаимодействовать с этими элементами."
    },
    "fix": {
      "Remove aria-hidden from interactive elements or make them non-interactive.": "Уберите aria-hidden с интерактивных элементов или отключите возможность взаимодействия."
    }
  },
  "S08": {
    "title": "Сдвиги интерфейса после загрузки страницы (CLS)",
    "why": {
      "Agent clicks stale coordinates → task fails; lab CLS misses this": "Меню или баннер смещается, и агент нажимает не туда. Лабораторный CLS может не учесть этот сдвиг."
    },
    "fix": {
      "Stabilize late-shifting menus/banners after load settles.": "Зафиксируйте положение меню и баннеров, которые появляются после загрузки страницы."
    }
  },
  "S09": {
    "title": "На формах нет декларативных атрибутов WebMCP",
    "why": {
      "Agents parse pixels instead of calling tools": "ИИ-агенты вынуждены разбирать внешний вид страницы вместо вызова инструментов."
    },
    "fix": {
      "Add WebMCP declarative data attributes to forms.": "Добавьте к формам декларативные атрибуты WebMCP."
    }
  },
  "S10": {
    "title": "Некорректная или неполная схема инструмента WebMCP",
    "why": {
      "Registered tools unusable by agents": "ИИ-агенты не могут использовать зарегистрированный инструмент."
    },
    "fix": {
      "Ensure data-mcp attributes contain valid JSON.": "Проверьте, что атрибуты data-mcp содержат корректный JSON."
    }
  },
  "S11": {
    "title": "ИИ-агенты не могут завершить ключевые действия: заказ, бронь или обращение",
    "why": {
      "AI-visibility leakage on money actions": "Агент может не завершить действие, важное для конверсии."
    },
    "fix": {
      "Annotate key-flow forms (checkout/booking/contact) for agent completion.": "Разметьте формы заказа, бронирования и обращений, чтобы ИИ-агенты могли их заполнить."
    }
  },
  "S12": {
    "title": "JavaScript слишком поздно регистрирует инструменты или элементы",
    "why": {
      "Agents miss elements during snapshot": "ИИ-агенты могут не увидеть элементы в снимке страницы."
    },
    "fix": {
      "Register interactive elements/links server-side or early in load.": "Добавьте интерактивные элементы и ссылки на сервере или сразу при загрузке страницы."
    }
  },
  "S13": {
    "title": "В GA4 не настроен учёт переходов от ИИ-ассистентов",
    "why": {
      "Can't measure agentic/AI referral traffic": "Без отдельного канала или сегмента такой трафик невозможно измерить."
    },
    "fix": {
      "Add a GA4 channel/segment for AI-assistant referral traffic.": "Добавьте в GA4 отдельный канал или сегмент для переходов от ИИ-ассистентов."
    }
  },
  "T01": {
    "title": "Прописные буквы в URL",
    "why": {
      "Case-duplication risk": "Адреса, различающиеся только регистром, могут стать дублями."
    },
    "fix": {
      "Use lowercase URLs.": "Используйте строчные буквы в URL."
    }
  },
  "T02": {
    "title": "Пробелы, небезопасные символы или символы вне ASCII в URL",
    "why": {
      "Encoding issues": "Возможны ошибки кодирования адреса."
    },
    "fix": {
      "Remove unsafe characters.": "Удалите из URL небезопасные символы."
    }
  },
  "T03": {
    "title": "Двойные косые черты или повторы в пути URL",
    "why": {
      "Duplication, messy": "Такие адреса сложнее читать, и они могут дублироваться."
    },
    "fix": {
      "Remove double slashes.": "Удалите двойные косые черты в пути URL.",
      "Remove repetitive segments.": "Удалите повторяющиеся сегменты пути URL."
    }
  },
  "T04": {
    "title": "Слишком длинный URL (более примерно 115 символов)",
    "why": {
      "Truncation, usability": "Адрес неудобно читать, а при отображении он может обрезаться."
    },
    "fix": {
      "Shorten URL.": "Сократите URL."
    }
  },
  "T05": {
    "title": "Идентификаторы сессий или параметры отслеживания в индексируемых URL",
    "why": {
      "Duplication": "Параметры могут создавать дубли страниц."
    },
    "fix": {
      "Remove tracking params from indexable URLs.": "Удалите параметры отслеживания из индексируемых URL."
    }
  },
  "T06": {
    "title": "Слишком глубокая вложенность пути URL",
    "why": {
      "Architecture signal": "Длинный путь может указывать на сложную структуру сайта."
    },
    "fix": {
      "Flatten architecture.": "Уменьшите глубину вложенности страниц."
    }
  },
  "T07": {
    "title": "Непонятные URL, например ?p=123",
    "why": {
      "Weak topical + AI signal": "Из адреса трудно понять тему страницы."
    },
    "fix": {
      "Use descriptive slugs.": "Используйте понятные названия в адресах страниц."
    }
  },
  "T08": {
    "title": "URL со слешем и без него возвращают HTTP 200",
    "why": {
      "Duplication": "Два адреса могут дублировать одну страницу."
    }
  },
  "T09": {
    "title": "Слова в URL разделены подчёркиваниями вместо дефисов",
    "why": {
      "Legacy convention": "Подчёркивания относятся к устаревшему способу оформления адресов."
    },
    "fix": {
      "Use hyphens.": "Разделяйте слова в URL дефисами."
    }
  },
  "U01": {
    "title": "На страницах пагинации задан noindex",
    "why": {
      "Google stops following → products lost": "Google может перестать переходить по ссылкам, и часть товаров останется необнаруженной.",
      "Google stops following -> products lost": "Google может перестать переходить по ссылкам, и часть товаров останется необнаруженной.",
      "Google stops following": "Google может перестать переходить по ссылкам с этих страниц."
    },
    "fix": {
      "Remove noindex from paginated pages.": "Уберите директиву noindex со страниц пагинации."
    }
  },
  "U02": {
    "title": "На одной странице несколько значений rel=next или rel=prev",
    "why": {
      "Invalid pagination markup": "Разметка пагинации некорректна."
    },
    "fix": {
      "Ensure only one next/prev tag.": "Оставьте не более одного тега rel=\"next\" и одного тега rel=\"prev\"."
    }
  },
  "U03": {
    "title": "Страницы пагинации со второй указывают первую как canonical",
    "why": {
      "Component pages dropped": "Последующие страницы списка могут выпасть из индекса."
    },
    "fix": {
      "Self-canonicalize paginated pages.": "Укажите каждой странице пагинации собственный URL как канонический."
    }
  },
  "U04": {
    "title": "У бесконечной прокрутки нет отдельных URL страниц",
    "why": {
      "Content undiscoverable": "Робот может не обнаружить часть контента."
    },
    "fix": {
      "Provide crawlable paginated URLs alongside infinite scroll.": "В дополнение к бесконечной прокрутке добавьте отдельные доступные для обхода URL страниц."
    }
  },
  "U05": {
    "title": "Для длинного списка нет страницы «Показать всё» или пути обхода",
    "why": {
      "Deep items uncrawled": "Роботы могут не добраться до элементов в глубине списка."
    },
    "fix": {
      "Offer a 'view all' page or a crawl path to deep list items.": "Добавьте страницу «Показать всё» или ссылки, по которым робот дойдёт до дальних элементов списка."
    }
  },
  "V01": {
    "title": "В индекс попала стандартная рубрика Uncategorized",
    "why": {
      "Thin taxonomy page": "У страницы рубрики может быть мало самостоятельного контента."
    },
    "fix": {
      "Rename or remove Uncategorized.": "Переименуйте или удалите рубрику «Без рубрики»."
    }
  },
  "V02": {
    "title": "Индексируются архивы тегов, авторов или дат с малым объёмом контента либо дублями",
    "why": {
      "Index bloat": "В индексе появляются лишние страницы."
    },
    "fix": {
      "Noindex archives if not needed.": "Добавьте noindex страницам архивов, которым не нужна индексация."
    }
  },
  "V03": {
    "title": "В индекс попали страницы вложений",
    "why": {
      "Thin auto-generated pages": "Это автоматически созданные страницы с малым объёмом полезного контента."
    },
    "fix": {
      "Redirect attachments to parent.": "Настройте перенаправление со страниц вложений на родительские страницы."
    }
  },
  "V04": {
    "title": "Индексируются страницы пагинации комментариев (/comment-page-)",
    "why": {
      "Duplication": "Они могут дублировать исходную страницу."
    },
    "fix": {
      "Disable comment pagination.": "Отключите разбивку комментариев на страницы."
    }
  },
  "V05": {
    "title": "Страницы внутреннего поиска (?s=) доступны для индексирования",
    "why": {
      "Infinite thin pages": "Поиск может генерировать неограниченное число страниц с малым объёмом контента."
    },
    "fix": {
      "Noindex search results.": "Добавьте noindex страницам результатов поиска по сайту."
    }
  },
  "V06": {
    "title": "Одновременно активны два SEO-плагина: Yoast и Rank Math",
    "why": {
      "Conflicting meta/schema output": "Плагины могут выводить конфликтующие метатеги и структурированные данные."
    },
    "fix": {
      "Deactivate one SEO plugin.": "Отключите один из SEO-плагинов."
    }
  },
  "V07": {
    "title": "Тег canonical отсутствует или дублируется темой и плагином",
    "why": {
      "Double canonical": "Тема и плагин могут одновременно выводить canonical."
    },
    "fix": {
      "Fix theme to not output canonical.": "Уберите из темы вывод дублирующей канонической ссылки."
    }
  },
  "V08": {
    "title": "Автоматические размеры изображений увеличивают объём медиа или WebP недоступен",
    "why": {
      "Speed": "Избыточный объём изображений замедляет страницу."
    },
    "fix": {
      "Serve images as WebP/AVIF (e.g. a WP image-optimization plugin).": "Отдавайте изображения в WebP или AVIF, например через плагин оптимизации изображений WordPress."
    }
  },
  "V09": {
    "title": "Робот может обойти URL ?replytocom, лент и трекбэков",
    "why": {
      "Crawl waste": "На такие служебные адреса расходуется ресурс обхода."
    },
    "fix": {
      "Disallow in robots.txt.": "Запретите обход этого пути в robots.txt."
    }
  },
  "V10": {
    "title": "Тестовый сайт индексируется или noindex остался на рабочем сайте",
    "why": {
      "Duplicate-site / leak disaster": "Тестовая копия может попасть в поиск, а рабочая — выпасть из индекса."
    },
    "fix": {
      "Noindex staging sites.": "Добавьте noindex на страницах тестовых сайтов."
    }
  },
  "V11": {
    "title": "Большое число плагинов увеличивает время отрисовки или число запросов",
    "why": {
      "Speed": "Страница может загружаться медленнее."
    },
    "fix": {
      "Audit plugins.": "Проверьте установленные плагины."
    }
  },
  "V12": {
    "title": "REST API или ленты публикуют лишние данные",
    "why": {
      "Hardening": "Стоит проверить, соответствует ли объём доступных данных настройкам сайта."
    },
    "fix": {
      "Restrict REST API user endpoint.": "Ограничьте доступ к списку пользователей через REST API."
    }
  },
  "V13": {
    "title": "DOCTYPE отсутствует или расположен не в начале документа",
    "why": {
      "Without a leading <!DOCTYPE html>, browsers fall back to quirks mode, which changes box-model and layout behavior.": "Без <!DOCTYPE html> в начале браузер переходит в режим совместимости, который меняет блочную модель и отрисовку.",
      "Missing/misplaced DOCTYPE triggers quirks mode.": "Без DOCTYPE в начале документа браузер переходит в режим совместимости."
    },
    "fix": {
      "Ensure the document begins with <!DOCTYPE html>.": "Начинайте документ с объявления <!DOCTYPE html>."
    }
  },
  "V14": {
    "title": "У тега <html> нет атрибута lang",
    "why": {
      "Screen readers and search engines use the lang attribute to determine page language.": "Экранные дикторы и поисковые системы определяют язык страницы по атрибуту lang.",
      "No language declared for the document.": "Не указан язык документа."
    },
    "fix": {
      "Add a lang attribute to the <html> element, e.g. <html lang=\"en\">.": "Добавьте атрибут lang к элементу <html>. Например, <html lang=\"en\"> для английского языка."
    }
  },
  "V15": {
    "title": "На странице несколько элементов <title>",
    "why": {
      "More than one <title> is invalid; engines pick one unpredictably.": "HTML допускает только один <title>. При нескольких заголовках поисковая система может выбрать любой из них.",
      "Multiple <title> elements are invalid HTML.": "Несколько элементов <title> нарушают требования HTML."
    },
    "fix": {
      "Keep exactly one <title> element in the document <head>.": "Оставьте ровно один элемент <title> внутри <head>."
    }
  },
  "V16": {
    "title": "Кодировка документа не объявлена",
    "why": {
      "Without a declared charset the browser guesses encoding, which can mojibake text.": "Браузер пытается определить кодировку сам и может отобразить текст неверно.",
      "No character-encoding declaration in the first 1024 bytes or Content-Type.": "Кодировка не указана в первых 1024 байтах документа или в заголовке Content-Type."
    },
    "fix": {
      "Add <meta charset=\"utf-8\"> as the first element in <head>.": "Добавьте <meta charset=\"utf-8\"> первым элементом внутри <head>."
    }
  },
  "V17": {
    "title": "В <head> есть недопустимый элемент",
    "why": {
      "Flow content (img, div, p, ...) inside <head> prematurely closes it, dropping later metadata.": "Элементы img, div, p и другие элементы содержимого внутри <head> могут преждевременно закрыть его, и последующие метаданные потеряются.",
      "Invalid elements inside <head> close it early and drop metadata.": "Недопустимые элементы преждевременно закрывают <head>, и последующие метаданные теряются."
    },
    "fix": {
      "Move flow content out of <head>; keep only metadata elements there.": "Переместите элементы содержимого из <head>, оставив в нём только элементы метаданных."
    }
  },
  "W01": {
    "title": "Теги GA4 или GTM отсутствуют либо дублируются",
    "why": {
      "Measurement gap": "Данные аналитики могут отсутствовать или искажаться."
    },
    "fix": {
      "Install GA4 or GTM.": "Установите Google Analytics 4 или Google Tag Manager.",
      "Remove duplicate tags.": "Удалите дублирующиеся теги счётчиков."
    }
  },
  "W02": {
    "title": "Право собственности в Google Search Console не подтверждено",
    "why": {
      "No Search Console data": "Данные Google Search Console недоступны."
    },
    "fix": {
      "Verify the site in Search Console (meta tag or DNS).": "Подтвердите право собственности на сайт в Google Search Console через метатег или DNS."
    }
  },
  "W03": {
    "title": "Значок сайта отсутствует или не загружается",
    "why": {
      "Branding + SERP display": "Значок помогает узнавать сайт, в том числе в поисковой выдаче."
    },
    "fix": {
      "Add a favicon.": "Добавьте значок сайта (favicon)."
    }
  },
  "W04": {
    "title": "Нет полезной страницы ошибки 404",
    "why": {
      "UX + recovery": "Понятная страница ошибки помогает посетителю вернуться к нужному разделу.",
      "A non-404 for missing URLs creates soft-404 duplication": "Если отсутствующий URL возвращает код, отличный от 404, могут возникать дубли мягких ошибок 404.",
      "Missing URLs should return 404": "Несуществующие URL должны возвращать HTTP 404."
    },
    "fix": {
      "Return a proper 404 status for non-existent URLs.": "Настройте возврат кода HTTP 404 для несуществующих URL."
    }
  },
  "W05": {
    "title": "Несколько адресов главной страницы возвращают HTTP 200 (/, /index.php, /home)",
    "why": {
      "Duplication": "В поиске могут появиться дубли главной страницы."
    }
  }
};
