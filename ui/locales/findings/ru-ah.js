export default {
  "A01": {
    "title": "Страница заблокирована в robots.txt",
    "why": {
      "Important URL disallowed; content never crawled/indexed": "Роботам запрещён обход важного URL, поэтому его содержимое не попадёт в индекс.",
      "Content never crawled/indexed": "Роботы не сканируют и не индексируют эту страницу.",
      "Important URL disallowed in robots.txt": "Важный URL закрыт для обхода в robots.txt."
    },
    "fix": {
      "Remove the Disallow rule for this URL if it should be indexed.": "Если URL должен индексироваться, уберите для него правило Disallow."
    }
  },
  "A02": {
    "title": "robots.txt запрещает загрузку CSS или JavaScript",
    "why": {
      "Blocks rendering resources → Google can't render page": "Google не может загрузить ресурсы, необходимые для отрисовки страницы.",
      "Blocks rendering resources so Google can't render the page": "Google не может загрузить ресурсы, необходимые для отрисовки страницы.",
      "Rendering resources blocked": "Ресурсы, необходимые для отрисовки страницы, закрыты для обхода."
    },
    "fix": {
      "Allow CSS/JS paths in robots.txt so Google can render the page.": "Разрешите в robots.txt доступ к необходимым CSS и JavaScript, чтобы Google мог отрисовать страницу."
    }
  },
  "A03": {
    "title": "robots.txt отсутствует или возвращает 5xx",
    "why": {
      "Crawlers may treat whole site as disallowed on 5xx": "При ответе 5xx поисковые роботы могут приостановить обход всего сайта.",
      "5xx robots.txt can block the whole site": "Ответ 5xx при запросе robots.txt может остановить обход всего сайта."
    },
    "fix": {
      "Fix the server error serving robots.txt.": "Исправьте ошибку сервера при отдаче robots.txt."
    }
  },
  "A04": {
    "title": "На важной странице указан noindex",
    "why": {
      "Page dropped from index": "Страница исключается из поискового индекса."
    },
    "fix": {
      "Remove noindex if this page should rank.": "Удалите noindex, если страница должна появляться в поиске."
    }
  },
  "A05": {
    "title": "Заголовок X-Robots-Tag содержит noindex",
    "why": {
      "Header-level noindex, easy to miss": "Запрет индексации в HTTP-заголовке легко пропустить."
    },
    "fix": {
      "Remove noindex from the X-Robots-Tag response header.": "Удалите noindex из заголовка ответа X-Robots-Tag."
    }
  },
  "A06": {
    "title": "Несогласованность между noindex,follow и noindex,nofollow",
    "why": {
      "Link equity handling differs; misconfig": "Директивы по-разному влияют на переходы роботов по ссылкам и передачу ссылочного веса."
    },
    "fix": {
      "Confirm you intend to block link-following too; 'noindex,follow' is usually safer.": "Уточните, нужно ли запрещать переходы по ссылкам. Обычно безопаснее использовать noindex,follow."
    }
  },
  "A07": {
    "title": "Противоречивые сигналы индексации в метатеге, заголовке или canonical",
    "why": {
      "Ambiguous directives; unpredictable indexing": "Из-за противоречивых директив результат индексации непредсказуем.",
      "Meta robots and X-Robots-Tag disagree; unpredictable indexing.": "Директивы meta robots и X-Robots-Tag расходятся, поэтому результат индексации непредсказуем."
    },
    "fix": {
      "Make the meta robots and X-Robots-Tag header agree for this URL.": "Согласуйте директивы meta robots и заголовка X-Robots-Tag для этого URL."
    }
  },
  "A08": {
    "title": "JavaScript меняет директиву noindex",
    "why": {
      "Render-dependent indexing risk": "Индексация зависит от того, успеет ли робот отрисовать страницу."
    },
    "fix": {
      "Emit the final robots directive in the server HTML.": "Укажите итоговую директиву robots в серверном HTML."
    }
  },
  "A09": {
    "title": "URL есть в карте сайта или Search Console, но на него нет внутренних ссылок",
    "why": {
      "Not discoverable via crawl; wasted page": "При обходе по ссылкам поисковый робот не сможет найти эту страницу."
    },
    "fix": {
      "Add internal links from relevant pages.": "Добавьте внутренние ссылки с тематически близких страниц."
    }
  },
  "A10": {
    "title": "До страницы больше четырёх переходов с главной",
    "why": {
      "Deep pages crawled/indexed less": "Поисковые роботы реже обходят и индексируют такие страницы."
    },
    "fix": {
      "Flatten the path / add contextual internal links.": "Сократите путь до страницы или добавьте внутренние ссылки из тематически близкого контента."
    }
  },
  "A11": {
    "title": "Много индексируемых URL с низкой ценностью",
    "why": {
      "Dilutes crawl of important pages": "URL с параметрами и фильтрами расходуют ресурсы обхода, оставляя меньше внимания важным страницам."
    },
    "fix": {
      "Canonicalize to the clean URL or block the parameter pattern.": "Укажите canonical на URL без лишних параметров или запретите обход соответствующего шаблона."
    }
  },
  "A12": {
    "title": "Внутренние ссылки ведут на неиндексируемую страницу",
    "why": {
      "Link equity leaking to dead ends": "Часть внутреннего ссылочного веса передаётся страницам, которые не будут индексироваться."
    },
    "fix": {
      "Remove internal links to non-indexable pages, or make the page indexable.": "Удалите внутренние ссылки на неиндексируемые страницы или разрешите их индексацию."
    }
  },
  "A13": {
    "title": "Внутренние ссылки на важные страницы помечены nofollow",
    "why": {
      "Blocks equity/discovery internally": "Директива nofollow может мешать обнаружению страниц и передаче ссылочного веса внутри сайта."
    },
    "fix": {
      "Remove nofollow from internal links you want crawled.": "Уберите nofollow с внутренних ссылок, по которым поисковые роботы должны переходить."
    }
  },
  "A14": {
    "title": "Неожиданные директивы nosnippet, noarchive или max-snippet",
    "why": {
      "Suppresses SERP display features": "Эти директивы ограничивают отображение сниппета и других элементов в поиске."
    },
    "fix": {
      "Confirm you intend to suppress snippet/preview features.": "Проверьте, действительно ли нужно ограничивать сниппет или предпросмотр."
    }
  },
  "A15": {
    "title": "Внутренние ссылки ведут на URL, запрещённый для обхода",
    "why": {
      "Confusing signals; wasted links": "Ссылки и запрет обхода посылают противоречивые сигналы и затрудняют навигацию роботов."
    },
    "fix": {
      "Remove internal links to robots-disallowed URLs.": "Уберите внутренние ссылки на URL, закрытые правилами robots.txt."
    }
  },
  "B01": {
    "title": "Клиентские ошибки 4xx, в том числе 404",
    "why": {
      "Broken pages; wasted crawl; bad UX": "Недоступные страницы мешают пользователям и расходуют ресурсы обхода."
    },
    "fix": {
      "Fix or 301-redirect; update internal links.": "Исправьте ответ или настройте редирект 301. Обновите внутренние ссылки."
    }
  },
  "B02": {
    "title": "Ошибки сервера 5xx",
    "why": {
      "Server failing; severe if on key/many pages": "Сервер не может обработать запрос. Это особенно критично для важных страниц или при массовых ошибках."
    },
    "fix": {
      "Investigate server logs; restore 200.": "Проверьте журналы сервера и восстановите ответ 200."
    }
  },
  "B03": {
    "title": "Мягкая ошибка 404: страница «не найдена» отвечает кодом 200",
    "why": {
      "Thin/empty page indexed as valid": "Поисковик может проиндексировать пустую страницу или страницу ошибки как рабочую."
    },
    "fix": {
      "Return a real 404/410, or restore/replace the content.": "Возвращайте код 404 или 410 либо восстановите или замените содержимое."
    }
  },
  "B04": {
    "title": "Нерабочие внутренние ссылки на ответы 4xx или 5xx",
    "why": {
      "Equity loss + UX; list inlink sources": "Такие ссылки мешают пользователям и приводят к потере ссылочного веса. В аудите указаны страницы, на которых они размещены.",
      "Equity loss + UX": "Битые ссылки ухудшают навигацию и мешают передаче ссылочного веса."
    },
    "fix": {
      "Fix or remove internal links pointing to 4xx/5xx pages.": "Исправьте или удалите внутренние ссылки на страницы с ответами 4xx и 5xx."
    }
  },
  "B05": {
    "title": "Нерабочие исходящие ссылки",
    "why": {
      "UX + trust signal degradation": "Это ухудшает навигацию и может снижать доверие пользователей.",
      "UX + trust": "Битые внешние ссылки мешают пользователям и снижают доверие к сайту."
    },
    "fix": {
      "Fix or remove broken outbound links.": "Исправьте или удалите неработающие внешние ссылки."
    }
  },
  "B06": {
    "title": "Цепочки редиректов",
    "why": {
      "Wastes crawl, dilutes equity, slows load": "Цепочки замедляют загрузку, увеличивают число запросов и могут ослаблять передачу ссылочного веса."
    },
    "fix": {
      "Point the first URL directly at the final destination (single 301).": "Настройте один редирект 301 с исходного URL сразу на конечный."
    }
  },
  "B07": {
    "title": "Циклические редиректы",
    "why": {
      "Page unreachable": "До страницы невозможно добраться."
    },
    "fix": {
      "Break the loop; map to a single final 200 URL.": "Разорвите цикл и направьте редирект на конечный URL с ответом 200."
    }
  },
  "B08": {
    "title": "Временный редирект 302 или 307 вместо постоянного",
    "why": {
      "Equity may not fully pass": "Ссылочный вес может передаваться не полностью."
    },
    "fix": {
      "Use 301/308 for permanent moves to pass equity.": "Для постоянного переноса используйте 301 или 308."
    }
  },
  "B09": {
    "title": "Внутренние ссылки ведут на редиректы",
    "why": {
      "Should link final URL directly": "Внутренние ссылки должны вести сразу на конечный URL.",
      "Should link the final URL directly": "Внутренние ссылки должны вести сразу на конечный URL.",
      "Link the final URL directly": "Прямая ссылка позволяет перейти на нужную страницу без редиректа."
    },
    "fix": {
      "Update internal links to point at the redirect's destination.": "Замените адреса во внутренних ссылках на конечные URL редиректов."
    }
  },
  "B10": {
    "title": "Canonical ведёт на URL с редиректом",
    "why": {
      "Canonical target itself redirects": "Канонический URL сам перенаправляет на другой адрес.",
      "Canonical target redirects": "URL, указанный в canonical, перенаправляет на другой адрес."
    },
    "fix": {
      "Point the canonical at the final (non-redirecting) URL.": "Укажите в canonical конечный URL, который не перенаправляет дальше."
    }
  },
  "B11": {
    "title": "Редирект ведёт на страницу с ошибкой 4xx или 5xx",
    "why": {
      "Dead redirect": "Цель редиректа недоступна."
    },
    "fix": {
      "Redirect to a working 200 URL.": "Укажите рабочий конечный URL с ответом 200."
    }
  },
  "B12": {
    "title": "Перенаправление через meta refresh или JavaScript",
    "why": {
      "Non-standard redirect; weaker signal": "Это нестандартный способ перенаправления, который даёт поисковикам более слабый сигнал."
    },
    "fix": {
      "Replace with a server-side 301.": "Замените его серверным редиректом 301."
    }
  },
  "B13": {
    "title": "Нет перенаправления с HTTP на HTTPS",
    "why": {
      "Insecure access path": "Сайт остаётся доступен по незащищённому протоколу."
    },
    "fix": {
      "301-redirect all HTTP to HTTPS.": "Настройте редирект 301 со всех HTTP-адресов на HTTPS."
    }
  },
  "B14": {
    "title": "Шаблоны возвращают разные коды редиректов при миграции",
    "why": {
      "Inconsistent migration mapping": "Правила перенаправления после миграции настроены непоследовательно."
    },
    "fix": {
      "Ensure redirects consistently use the same status code.": "Проверьте, что редиректы одного назначения используют одинаковый код ответа."
    }
  },
  "C01": {
    "title": "Отсутствует canonical",
    "why": {
      "No consolidation signal on dup-prone URLs": "На URL, где возможны дубли, не указан предпочтительный адрес."
    },
    "fix": {
      "Add a self-referential canonical.": "Добавьте canonical, указывающий на саму страницу."
    }
  },
  "C02": {
    "title": "Canonical указывает на другую страницу",
    "why": {
      "Page canonicalizes away, drops from index": "Страница может уступить место каноническому URL в индексе.",
      "Page canonicalizes away, may drop from index": "Страница может уступить место каноническому URL в индексе."
    },
    "fix": {
      "Point the canonical at this URL unless consolidation is intended.": "Если объединять страницы не требуется, укажите canonical на текущий URL."
    }
  },
  "C03": {
    "title": "Canonical указывает на неиндексируемый URL",
    "why": {
      "Contradictory signals": "Canonical и noindex дают поисковому роботу противоречивые сигналы.",
      "Canonical target is noindex": "Каноническая страница закрыта от индексации директивой noindex."
    },
    "fix": {
      "Point the canonical at an indexable URL.": "Укажите в canonical URL, доступный для индексации."
    }
  },
  "C04": {
    "title": "Canonical ведёт на редирект или ответ 4xx или 5xx",
    "why": {
      "Broken canonical target": "Указанный канонический URL недоступен напрямую."
    },
    "fix": {
      "Ensure canonical points to a 200 OK URL.": "Укажите в canonical URL, который отвечает кодом 200."
    }
  },
  "C05": {
    "title": "На странице несколько противоречащих друг другу canonical",
    "why": {
      "Google may ignore all": "Google может проигнорировать все указанные canonical."
    },
    "fix": {
      "Keep exactly one canonical.": "Оставьте ровно один canonical."
    }
  },
  "C06": {
    "title": "Canonical в HTTP-заголовке и HTML расходятся",
    "why": {
      "Conflicting canonical sources": "Источники задают разные канонические URL."
    },
    "fix": {
      "Make both agree.": "Укажите одинаковый канонический URL в HTTP-заголовке и HTML."
    }
  },
  "C07": {
    "title": "JavaScript меняет, добавляет или удаляет canonical",
    "why": {
      "Render-dependent canonical": "Канонический адрес зависит от отрисовки страницы."
    },
    "fix": {
      "Emit the final canonical in server HTML.": "Укажите итоговый canonical в серверном HTML."
    }
  },
  "C08": {
    "title": "Canonical указывает на другой домен",
    "why": {
      "Consolidates to another domain": "Поисковик может объединить сигналы страницы с URL на другом домене."
    },
    "fix": {
      "Confirm intentional; usually canonical stays on-domain.": "Проверьте, сделано ли это намеренно. Обычно canonical оставляют в том же домене."
    }
  },
  "C09": {
    "title": "В canonical используется неполный или относительный URL",
    "why": {
      "Fragile, misparsed": "Поисковый робот может неверно определить канонический адрес."
    },
    "fix": {
      "Use an absolute canonical inside <head>.": "Укажите абсолютный URL в canonical внутри <head>."
    }
  },
  "C10": {
    "title": "URL с параметрами не ссылается через canonical на чистый адрес",
    "why": {
      "Duplicate param variants indexed": "Дубли с разными параметрами могут попасть в индекс."
    },
    "fix": {
      "Canonicalize to the clean URL or block it.": "Укажите canonical на чистый URL или запретите обход варианта с параметрами."
    }
  },
  "C11": {
    "title": "Canonical со второй и последующих страниц ведёт на первую",
    "why": {
      "Google drops component pages": "Google может исключить остальные страницы пагинации из индекса."
    },
    "fix": {
      "Use self-referential canonicals on paginated URLs.": "Укажите на каждой странице пагинации canonical на её собственный URL."
    }
  },
  "D01": {
    "title": "На странице отсутствует title",
    "why": {
      "No primary relevance/CTR signal": "Поисковик получает меньше информации о теме страницы, а вы хуже контролируете заголовок в выдаче.",
      "No primary relevance/CTR signal.": "Поисковик получает меньше информации о теме страницы, а вы хуже контролируете заголовок в выдаче."
    },
    "fix": {
      "Add a descriptive <title> tag.": "Добавьте содержательный тег <title>.",
      "Add a unique, descriptive title tag.": "Добавьте уникальный и содержательный тег <title>."
    }
  },
  "D02": {
    "title": "Одинаковые title на разных URL",
    "why": {
      "Cannibalization, unclear target": "Страницы могут конкурировать по одним запросам, и пользователю сложнее понять, чем они отличаются."
    }
  },
  "D03": {
    "title": "Title слишком длинный: больше примерно 60 символов или 575 пикселей",
    "why": {
      "Truncated in SERP": "Заголовок может обрезаться в поисковой выдаче."
    },
    "fix": {
      "Shorten to avoid truncation.": "Сократите title, чтобы снизить риск обрезки."
    }
  },
  "D04": {
    "title": "Title слишком короткий: меньше примерно 30 символов",
    "why": {
      "Under-optimized": "Заголовок может передавать слишком мало информации о странице."
    },
    "fix": {
      "Expand the title to use available space.": "Дополните title полезной информацией о странице."
    }
  },
  "D05": {
    "title": "На странице несколько тегов <title>",
    "why": {
      "Invalid; ambiguous": "Несколько тегов создают неоднозначность и нарушают структуру HTML."
    },
    "fix": {
      "Keep a single title tag.": "Оставьте один тег <title>."
    }
  },
  "D06": {
    "title": "Title и H1 полностью совпадают на всех страницах",
    "why": {
      "Missed keyword coverage": "Упущена возможность отразить разные аспекты темы и поисковые запросы."
    }
  },
  "D07": {
    "title": "Отсутствует meta description",
    "why": {
      "Google auto-generates; lost CTR control": "Поисковик сам выберет фрагмент для сниппета. Управлять его содержанием и кликабельностью будет сложнее."
    },
    "fix": {
      "Add a detailed description (about 120 to 320 characters) that summarizes the page and names its key products, services and topics, so search engines and AI assistants understand it.": "Добавьте подробное описание примерно на 120–320 символов. Кратко изложите содержание страницы и назовите основные товары, услуги и темы, чтобы поисковые системы и ИИ-помощники понимали страницу."
    }
  },
  "D08": {
    "title": "Одинаковые meta description",
    "why": {
      "Weak differentiation": "Описания слабо различают страницы в поисковой выдаче."
    }
  },
  "D09": {
    "title": "В meta description мало информации для ИИ",
    "why": {
      "Little context for AI assistants and searchers": "В описании мало контекста для ИИ-помощников и пользователей поиска."
    },
    "fix": {
      "Expand it into a detailed summary that names the key products, services and topics on the page, so AI and searchers understand it.": "Расширьте описание. Укажите основные товары, услуги и темы страницы, чтобы её содержание было понятно ИИ-помощникам и пользователям поиска."
    }
  },
  "D10": {
    "title": "Meta description слишком короткий",
    "why": {
      "Under-used real estate": "В описании можно передать больше полезной информации о странице."
    }
  },
  "D11": {
    "title": "На странице несколько meta description",
    "why": {
      "Ambiguous": "Неясно, какое описание использовать."
    },
    "fix": {
      "Ensure only one meta description exists.": "Оставьте одно meta description."
    }
  },
  "D12": {
    "title": "На странице отсутствует H1",
    "why": {
      "Lost relevance signal": "Нет основного заголовка, который помогает определить тему страницы."
    },
    "fix": {
      "Add one descriptive H1.": "Добавьте один содержательный H1."
    }
  },
  "D13": {
    "title": "На странице несколько H1",
    "why": {
      "Diluted primary topic (context-dependent)": "Основная тема может быть менее ясной. Это зависит от структуры страницы."
    },
    "fix": {
      "Prefer a single H1 (context-dependent).": "По возможности используйте один H1 с учётом структуры страницы."
    }
  },
  "D14": {
    "title": "Одинаковые H1 на разных URL",
    "why": {
      "Cannibalization": "Страницы могут конкурировать между собой в поиске."
    }
  },
  "D15": {
    "title": "Нарушена иерархия заголовков, например после H2 сразу идёт H4",
    "why": {
      "Accessibility + structure signal": "Пропуски уровней затрудняют понимание структуры документа, в том числе с экранным диктором."
    },
    "fix": {
      "Keep heading hierarchy sequential.": "Используйте заголовки последовательно, без пропуска уровней."
    }
  },
  "D16": {
    "title": "Пустые теги заголовков",
    "why": {
      "Structural noise": "Пустые заголовки усложняют структуру страницы."
    },
    "fix": {
      "Remove empty headings or add text.": "Удалите пустые заголовки или добавьте в них текст."
    }
  },
  "D17": {
    "title": "Title или description добавляются или меняются только JavaScript",
    "why": {
      "Render-dependent metadata": "Метаданные зависят от отрисовки страницы."
    },
    "fix": {
      "Render metadata server-side.": "Формируйте итоговые метаданные на сервере."
    }
  },
  "D18": {
    "title": "На странице есть meta keywords",
    "why": {
      "Legacy/ignored; sometimes spam signal": "Этот тег устарел. Большинство поисковых систем его игнорирует, а избыток ключевых слов может восприниматься как спам."
    },
    "fix": {
      "Remove the meta keywords tag.": "Удалите тег meta keywords."
    }
  },
  "D19": {
    "title": "Отсутствуют или неверно настроены теги Open Graph и Twitter Card",
    "why": {
      "Poor social/preview rendering": "При публикации ссылки в соцсетях предпросмотр может отображаться неправильно."
    },
    "fix": {
      "Add OG + Twitter Card tags for rich previews.": "Добавьте теги Open Graph и Twitter Card для корректного предпросмотра ссылки."
    }
  },
  "D20": {
    "title": "Отсутствует метатег viewport",
    "why": {
      "Mobile rendering broken": "Страница может неправильно отображаться на мобильных устройствах."
    },
    "fix": {
      "Add <meta name=viewport content='width=device-width, initial-scale=1'>.": "Добавьте <meta name=viewport content='width=device-width, initial-scale=1'>."
    }
  },
  "D21": {
    "title": "Заголовок длиннее 70 символов",
    "why": {
      "Too long for readability": "Из-за длины такой заголовок сложнее читать."
    },
    "fix": {
      "Tighten long headings.": "Сократите слишком длинные заголовки."
    }
  },
  "E01": {
    "title": "Полностью совпадающее содержимое страниц по хешу MD5",
    "why": {
      "Panda-class quality risk; index dilution": "Дубли могут ухудшить оценку качества сайта и засорять поисковый индекс."
    }
  },
  "E02": {
    "title": "Почти одинаковое содержимое страниц",
    "why": {
      "Product variants, boilerplate pages": "Такое бывает у вариантов товаров и страниц со значительной долей шаблонного текста."
    }
  },
  "E03": {
    "title": "Технические дубли URL с одинаковым содержимым",
    "why": {
      "Parameter/case duplication": "Адреса могут дублироваться из-за параметров или разного регистра символов."
    }
  },
  "E04": {
    "title": "Мало основного содержимого на странице",
    "why": {
      "Weak page, may not rank/be cited": "Малоинформативную страницу реже показывают в поиске или используют как источник."
    },
    "fix": {
      "Expand with useful, unique content or consolidate.": "Добавьте уникальное полезное содержимое или объедините страницу с близкой по теме."
    }
  },
  "E05": {
    "title": "На разных страницах совпадают title и meta description",
    "why": {
      "Strong duplication signal": "Эта комбинация служит сильным признаком дублирования.",
      "Same title+description on multiple URLs": "Несколько URL используют одинаковые title и meta description."
    },
    "fix": {
      "Differentiate title and meta description per page.": "Задайте каждой странице свой title и meta description."
    }
  },
  "E06": {
    "title": "Страницы с одинаковыми H1 или title конкурируют по запросам",
    "why": {
      "Pages compete for same query": "Страницы конкурируют по одним поисковым запросам.",
      "Pages compete for the same query": "Страницы конкурируют по одним поисковым запросам."
    },
    "fix": {
      "Consolidate or differentiate the competing pages.": "Объедините конкурирующие страницы или уточните назначение каждой."
    }
  },
  "E07": {
    "title": "Шаблонные блоки преобладают над основным содержимым",
    "why": {
      "Low unique value": "На странице мало уникальной информации."
    },
    "fix": {
      "Increase unique main content relative to nav/footer.": "Добавьте основное содержимое и увеличьте его долю по сравнению с меню и нижним колонтитулом."
    }
  },
  "E08": {
    "title": "На странице остался Lorem ipsum или текст-заполнитель",
    "why": {
      "Unfinished content shipped": "На сайте опубликован незавершённый текст."
    },
    "fix": {
      "Replace placeholder text before launch.": "Замените текст-заполнитель перед публикацией."
    }
  },
  "E09": {
    "title": "Необычно много орфографических или грамматических ошибок",
    "why": {
      "Quality/E-E-A-T signal": "Ошибки могут снижать доверие к содержанию и влиять на оценку его качества."
    },
    "fix": {
      "Shorten sentences; simplify vocabulary.": "Сократите предложения и используйте более простые слова."
    }
  },
  "E10": {
    "title": "Мало текста по сравнению с объёмом HTML",
    "why": {
      "Bloat / thin main content": "Разметка может быть избыточной, а основное содержимое — недостаточным."
    },
    "fix": {
      "Reduce markup bloat / increase content.": "Упростите разметку или увеличьте объём полезного содержимого."
    }
  },
  "E11": {
    "title": "Содержимое скрыто во вкладках, раскрывающихся блоках или за действиями JavaScript",
    "why": {
      "Invisible to AI crawlers & partially discounted": "Часть содержимого может быть недоступна ИИ-роботам или учитываться ими не полностью."
    },
    "fix": {
      "Ensure key content is visible on load or in server HTML.": "Сделайте ключевое содержимое видимым при загрузке страницы или добавьте его в серверный HTML."
    }
  },
  "E12": {
    "title": "Отсутствуют или дублируются даты публикации и изменения",
    "why": {
      "Freshness signal weak (matters for GEO)": "Поисковикам и ИИ-системам сложнее оценить актуальность страницы."
    },
    "fix": {
      "Expose publish and modified dates in markup.": "Добавьте даты публикации и изменения в разметку."
    }
  },
  "F01": {
    "title": "Страницы без входящих внутренних ссылок",
    "why": {
      "Undiscoverable, low authority": "Роботы не находят страницы при обходе по ссылкам, а страницы получают мало ссылочного веса."
    },
    "fix": {
      "Add relevant internal links pointing to this page.": "Добавьте внутренние ссылки с тематически близких страниц."
    }
  },
  "F02": {
    "title": "У страницы только одна входящая внутренняя ссылка",
    "why": {
      "Weak internal authority": "Страница получает мало внутреннего ссылочного веса."
    },
    "fix": {
      "Add contextual internal links from related pages.": "Добавьте контекстные внутренние ссылки с тематически близких страниц."
    }
  },
  "F03": {
    "title": "Слишком много ссылок на странице: больше примерно 100–150",
    "why": {
      "Equity dilution, crawl noise": "Ссылочный вес распределяется между большим числом адресов, и обход усложняется."
    },
    "fix": {
      "Reduce link count; dilution + crawl noise.": "Сократите число ссылок, чтобы уменьшить рассеивание ссылочного веса и лишние переходы при обходе."
    }
  },
  "F04": {
    "title": "До страницы больше трёх-четырёх переходов с главной",
    "why": {
      "Reduced crawl/rank priority": "Такие страницы могут получать меньший приоритет при обходе и ранжировании."
    },
    "fix": {
      "Flatten the path / add contextual internal links.": "Сократите путь до страницы или добавьте контекстные внутренние ссылки."
    }
  },
  "F05": {
    "title": "Пустой или некорректный текст ссылки",
    "why": {
      "Lost relevance context": "Роботам и пользователям сложнее понять, куда ведёт ссылка."
    },
    "fix": {
      "Add descriptive anchor text (or alt text if image links).": "Укажите понятный текст ссылки. Если ссылкой служит изображение, добавьте описательный alt."
    }
  },
  "F06": {
    "title": "Часто используются общие тексты ссылок вроде «нажмите здесь»",
    "why": {
      "Weak topical signal": "Общие фразы плохо передают тему целевой страницы."
    },
    "fix": {
      "Use descriptive, topical anchor text.": "Используйте текст, который описывает, куда ведёт ссылка."
    }
  },
  "F07": {
    "title": "Внутренние ссылки ведут на неканонические URL или редиректы",
    "why": {
      "Equity misdirected": "Ссылочный вес направляется на промежуточный или дублирующий URL."
    },
    "fix": {
      "Link directly to the canonical URL.": "Ссылайтесь сразу на канонический URL."
    }
  },
  "F08": {
    "title": "Ссылки недоступны для обхода из-за onclick, кнопок или отсутствия href",
    "why": {
      "Bots can't follow": "Поисковые роботы могут не перейти по ним."
    },
    "fix": {
      "Use <a href> for navigation so crawlers and agents can follow it.": "Используйте <a href> для навигации, чтобы роботы и ИИ-агенты могли переходить по ссылкам."
    }
  },
  "F09": {
    "title": "На внутренних ссылках неожиданно указан nofollow",
    "why": {
      "Blocks equity flow": "Это может ограничивать передачу ссылочного веса внутри сайта."
    },
    "fix": {
      "Remove nofollow from internal links you want crawled.": "Уберите nofollow с внутренних ссылок, по которым поисковые роботы должны переходить."
    }
  },
  "F10": {
    "title": "JavaScript добавляет или удаляет ссылки после загрузки HTML",
    "why": {
      "Render-dependent discovery": "Робот может найти ссылки только после отрисовки страницы."
    },
    "fix": {
      "Emit internal links in the server HTML.": "Размещайте внутренние ссылки в серверном HTML."
    }
  },
  "F11": {
    "title": "Нет навигационной цепочки или слабо выражена иерархия",
    "why": {
      "Structure + rich-result loss": "Поисковикам сложнее понять структуру сайта, а страницы могут потерять расширенные результаты."
    },
    "fix": {
      "Add breadcrumbs with BreadcrumbList schema.": "Добавьте навигационную цепочку с разметкой BreadcrumbList."
    }
  },
  "F12": {
    "title": "Внутренняя ссылка с HTTPS-страницы ведёт на HTTP",
    "why": {
      "Mixed-content / insecure hop": "Переход ведёт на незащищённый адрес."
    },
    "fix": {
      "Update links to https://.": "Обновите ссылки, чтобы они вели на https://."
    }
  },
  "G01": {
    "title": "Нерабочие исходящие ссылки с ответами 4xx или 5xx",
    "why": {
      "UX + trust": "Нерабочие ссылки мешают пользователям и могут снижать доверие к сайту."
    },
    "fix": {
      "Apply fix for G01": "Примените исправление для проверки G01."
    }
  },
  "G02": {
    "title": "Исходящие ссылки ведут на редиректы",
    "why": {
      "Minor inefficiency": "Лишний переход немного замедляет открытие ссылки."
    },
    "fix": {
      "Apply fix for G02": "Примените исправление для проверки G02."
    }
  },
  "G03": {
    "title": "Внешние ресурсы открываются по незащищённому HTTP",
    "why": {
      "Trust/security": "Переход на HTTP создаёт риск для безопасности и доверия пользователей."
    },
    "fix": {
      "Apply fix for G03": "Примените исправление для проверки G03."
    }
  },
  "G04": {
    "title": "У рекламных или пользовательских ссылок отсутствует нужный rel",
    "why": {
      "Guideline compliance": "Такие ссылки могут не соответствовать рекомендациям поисковых систем."
    },
    "fix": {
      "Apply fix for G04": "Примените исправление для проверки G04."
    }
  },
  "G05": {
    "title": "Исходящие ссылки ведут на вредоносные или спам-домены",
    "why": {
      "Trust/penalty risk": "Такие ссылки снижают доверие и могут повлечь санкции поисковых систем."
    },
    "fix": {
      "Apply fix for G05": "Примените исправление для проверки G05."
    }
  },
  "G06": {
    "title": "У ссылки с target=_blank отсутствует rel=noopener",
    "why": {
      "Security (tabnabbing)": "Открытая страница может получить доступ к исходной вкладке и подменить её."
    },
    "fix": {
      "Apply fix for G06": "Примените исправление для проверки G06."
    }
  },
  "H01": {
    "title": "У значимого изображения отсутствует alt",
    "why": {
      "Accessibility + image SEO + agentic readability": "Изображение сложнее понять пользователям экранных дикторов, поисковикам и ИИ-агентам."
    },
    "fix": {
      "Apply fix for H01": "Примените исправление для проверки H01."
    }
  },
  "H02": {
    "title": "У декоративного изображения отсутствует пустой alt=\"\"",
    "why": {
      "Screen readers announce noise": "Экранные дикторы могут озвучивать лишнюю информацию."
    },
    "fix": {
      "Apply fix for H02": "Примените исправление для проверки H02."
    }
  },
  "H03": {
    "title": "Alt слишком длинный или перегружен ключевыми словами",
    "why": {
      "Spam signal, poor a11y": "Это ухудшает доступность и может восприниматься как спам."
    },
    "fix": {
      "Apply fix for H03": "Примените исправление для проверки H03."
    }
  },
  "H04": {
    "title": "Изображение больше 100 КБ и не оптимизировано",
    "why": {
      "Page speed / CWV": "Тяжёлые изображения могут ухудшать скорость загрузки и показатели Core Web Vitals."
    },
    "fix": {
      "Apply fix for H04": "Примените исправление для проверки H04."
    }
  },
  "H05": {
    "title": "Для изображения не указаны width и height",
    "why": {
      "Layout shift → CWV + agentic instability": "При загрузке возможен сдвиг макета, влияющий на CLS и стабильность взаимодействия с ИИ-агентами."
    },
    "fix": {
      "Apply fix for H05": "Примените исправление для проверки H05."
    }
  },
  "H06": {
    "title": "Адрес изображения возвращает ошибку 4xx",
    "why": {
      "Missing media": "Изображение не загружается."
    },
    "fix": {
      "Apply fix for H06": "Примените исправление для проверки H06."
    }
  },
  "H07": {
    "title": "Изображение не использует WebP или AVIF",
    "why": {
      "Speed opportunity": "Современный формат может сократить объём загрузки."
    },
    "fix": {
      "Apply fix for H07": "Примените исправление для проверки H07."
    }
  },
  "H08": {
    "title": "Изображение ниже первого экрана загружается без lazy-loading",
    "why": {
      "Speed opportunity": "Отложенная загрузка может ускорить первоначальное отображение страницы."
    },
    "fix": {
      "Apply fix for H08": "Примените исправление для проверки H08."
    }
  },
  "H09": {
    "title": "У изображения, определяющего LCP, отсутствует fetchpriority",
    "why": {
      "LCP optimization": "Приоритизация загрузки может улучшить LCP."
    },
    "fix": {
      "Apply fix for H09": "Примените исправление для проверки H09."
    }
  },
  "H10": {
    "title": "Изображение значительно больше размера, в котором отображается",
    "why": {
      "Wasted bytes": "Пользователь загружает лишние данные."
    },
    "fix": {
      "Apply fix for H10": "Примените исправление для проверки H10."
    }
  },
  "H11": {
    "title": "Изображения отсутствуют в карте сайта",
    "why": {
      "Image discovery": "Поисковым роботам сложнее найти изображения."
    },
    "fix": {
      "Apply fix for H11": "Примените исправление для проверки H11."
    }
  }
};
