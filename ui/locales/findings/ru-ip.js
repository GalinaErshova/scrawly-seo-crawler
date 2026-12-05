// Localized presentation text keyed by stable check ID. English messages stay as lookup keys.
export default {
  "I01": {
    "title": "Нет обратной ссылки hreflang",
    "why": {
      "Cluster invalid": "Группа языковых версий недействительна."
    },
    "fix": {
      "Apply fix for I01": "Устраните проблему по проверке I01."
    }
  },
  "I02": {
    "title": "hreflang указывает на неканонический URL или URL с ответом не 200",
    "why": {
      "Broken alternate": "Альтернативная версия страницы недоступна."
    },
    "fix": {
      "Apply fix for I02": "Устраните проблему по проверке I02."
    }
  },
  "I03": {
    "title": "Некорректные коды языка или региона",
    "why": {
      "Ignored by Google": "Google игнорирует такие коды."
    },
    "fix": {
      "Apply fix for I03": "Устраните проблему по проверке I03."
    }
  },
  "I04": {
    "title": "Отсутствует x-default",
    "why": {
      "No fallback for unmatched locales": "Для неподдерживаемых языков и регионов не задана резервная версия."
    },
    "fix": {
      "Apply fix for I04": "Устраните проблему по проверке I04."
    }
  },
  "I05": {
    "title": "Конфликт hreflang и canonical",
    "why": {
      "Contradictory": "Языковая версия и канонический URL подают противоречивые сигналы."
    },
    "fix": {
      "Apply fix for I05": "Устраните проблему по проверке I05."
    }
  },
  "I06": {
    "title": "Несколько записей hreflang для одного языка и региона",
    "why": {
      "Ambiguous": "Поисковику трудно выбрать подходящую версию страницы."
    },
    "fix": {
      "Apply fix for I06": "Устраните проблему по проверке I06."
    }
  },
  "I07": {
    "title": "hreflang расходится в HTML, карте сайта и HTTP-заголовке",
    "why": {
      "Signal split": "Разные источники указывают на разные языковые версии."
    },
    "fix": {
      "Apply fix for I07": "Устраните проблему по проверке I07."
    }
  },
  "I08": {
    "title": "В hreflang нет ссылки на саму страницу",
    "why": {
      "Cluster incomplete": "Группа языковых версий неполная."
    },
    "fix": {
      "Apply fix for I08": "Устраните проблему по проверке I08."
    }
  },
  "J01": {
    "title": "Отсутствует обязательное свойство для типа разметки",
    "why": {
      "Blocks rich-result eligibility": "Страница не может получить расширенный результат поиска."
    },
    "fix": {
      "Apply fix for J01": "Устраните проблему по проверке J01."
    }
  },
  "J02": {
    "title": "Отсутствует рекомендуемое свойство разметки",
    "why": {
      "Weakens rich-result display": "Расширенный сниппет может отображаться менее полно."
    },
    "fix": {
      "Apply fix for J02": "Устраните проблему по проверке J02."
    }
  },
  "J03": {
    "title": "Некорректный синтаксис JSON-LD",
    "why": {
      "Markup ignored": "Поисковик игнорирует разметку."
    },
    "fix": {
      "Apply fix for J03": "Устраните проблему по проверке J03."
    }
  },
  "J04": {
    "title": "Используется Microdata или RDFa вместо JSON-LD",
    "why": {
      "Migration cleanup": "Разметку стоит привести к единому формату при миграции."
    },
    "fix": {
      "Apply fix for J04": "Устраните проблему по проверке J04."
    }
  },
  "J05": {
    "title": "Тип Schema.org не соответствует содержимому страницы",
    "why": {
      "Spam/guideline risk": "Разметка может нарушать правила поисковых систем."
    },
    "fix": {
      "Apply fix for J05": "Устраните проблему по проверке J05."
    }
  },
  "J06": {
    "title": "Дублирующиеся или противоречивые ссылки @id",
    "why": {
      "Entity graph broken": "Нарушаются связи между сущностями в разметке."
    },
    "fix": {
      "Apply fix for J06": "Устраните проблему по проверке J06."
    }
  },
  "J07": {
    "title": "Нет разметки Organization, LocalBusiness или Website",
    "why": {
      "Entity + local + GEO citation loss": "Поиску и ИИ сложнее распознать организацию, сайт или компанию с адресом."
    },
    "fix": {
      "Apply fix for J07": "Устраните проблему по проверке J07."
    }
  },
  "J08": {
    "title": "Нет разметки навигационной цепочки",
    "why": {
      "SERP breadcrumb loss": "Навигационная цепочка может не появиться в результатах поиска."
    },
    "fix": {
      "Apply fix for J08": "Устраните проблему по проверке J08."
    }
  },
  "J09": {
    "title": "Нет разметки статьи, автора или даты (E-E-A-T, GEO)",
    "why": {
      "AI citation + authorship signal": "Поиску и ИИ сложнее определить авторство и сослаться на статью."
    },
    "fix": {
      "Apply fix for J09": "Устраните проблему по проверке J09."
    }
  },
  "J10": {
    "title": "Нет подходящей разметки FAQ, HowTo, Product или Review",
    "why": {
      "Rich-result + AI-answer opportunity": "Страница может упустить возможности расширенного показа и цитирования в ответах ИИ."
    },
    "fix": {
      "Apply fix for J10": "Устраните проблему по проверке J10."
    }
  },
  "J11": {
    "title": "Название, адрес или телефон расходятся с сайтом или профилем компании в Google",
    "why": {
      "Local trust + citation confusion": "Противоречивые данные снижают доверие к сведениям о компании в локальном поиске."
    },
    "fix": {
      "Apply fix for J11": "Устраните проблему по проверке J11."
    }
  },
  "J12": {
    "title": "ratingValue или reviewCount выглядят недостоверными или относятся к отзывам о себе",
    "why": {
      "Guideline violation (manual action risk)": "Возможны нарушение правил поисковика и ручные меры."
    },
    "fix": {
      "Apply fix for J12": "Устраните проблему по проверке J12."
    }
  },
  "J13": {
    "title": "Разметка в исходном HTML и после отрисовки различается",
    "why": {
      "Render-dependent markup": "Доступность разметки зависит от отрисовки страницы."
    },
    "fix": {
      "Apply fix for J13": "Устраните проблему по проверке J13."
    }
  },
  "J14": {
    "title": "В разметке отсутствуют рекомендуемые свойства",
    "why": {
      "Missing recommended properties reduce rich-result eligibility and AI answer citation.": "Без рекомендуемых свойств меньше шансов на расширенный показ и цитирование в ответах ИИ.",
      "Missing recommended schema properties reduce rich-result eligibility.": "Без рекомендуемых свойств меньше шансов на расширенный показ."
    },
    "fix": {
      "Add the missing properties to the structured-data block(s).": "Добавьте отсутствующие свойства в блоки структурированных данных."
    }
  },
  "J15": {
    "title": "Microdata или RDFa используются без JSON-LD",
    "why": {
      "Google recommends JSON-LD; inline Microdata/RDFa is harder to maintain and parse.": "Google рекомендует JSON-LD. Разметку Microdata и RDFa внутри HTML сложнее поддерживать и обрабатывать.",
      "JSON-LD is Google's recommended structured-data format.": "Google рекомендует JSON-LD для структурированных данных."
    },
    "fix": {
      "Re-express the Microdata/RDFa markup as JSON-LD.": "Перенесите разметку Microdata или RDFa в JSON-LD."
    }
  },
  "K01": {
    "title": "Карты сайта нет или она не указана в robots.txt",
    "why": {
      "Discovery gap": "Поисковому роботу сложнее обнаружить URL."
    },
    "fix": {
      "Apply fix for K01": "Устраните проблему по проверке K01."
    }
  },
  "K02": {
    "title": "В карте сайта есть URL с ответом не 200",
    "why": {
      "Dirty sitemap; wasted crawl": "Робот тратит ресурсы на обход недоступных страниц."
    },
    "fix": {
      "Apply fix for K02": "Устраните проблему по проверке K02."
    }
  },
  "K03": {
    "title": "В карте сайта есть URL с noindex или canonical на другую страницу",
    "why": {
      "Conflicting signals": "Карта сайта и сигналы индексации противоречат друг другу."
    },
    "fix": {
      "Apply fix for K03": "Устраните проблему по проверке K03."
    }
  },
  "K04": {
    "title": "В карте сайта есть URL с перенаправлением",
    "why": {
      "Should list final URLs": "В карте сайта следует указывать конечные URL."
    },
    "fix": {
      "Apply fix for K04": "Устраните проблему по проверке K04."
    }
  },
  "K05": {
    "title": "В карте сайта нет индексируемых страниц",
    "why": {
      "Discovery gap": "Поисковому роботу сложнее обнаружить эти страницы."
    },
    "fix": {
      "Apply fix for K05": "Устраните проблему по проверке K05."
    }
  },
  "K06": {
    "title": "Карта сайта превышает 50 000 URL или 50 МБ без сжатия",
    "why": {
      "Spec violation": "Превышены ограничения протокола Sitemap."
    },
    "fix": {
      "Apply fix for K06": "Устраните проблему по проверке K06."
    }
  },
  "K07": {
    "title": "Некорректный XML карты сайта",
    "why": {
      "Not parsed": "Поисковый робот не может обработать карту сайта."
    },
    "fix": {
      "Apply fix for K07": "Устраните проблему по проверке K07."
    }
  },
  "K08": {
    "title": "Поле <lastmod> отсутствует или содержит явно неверную дату",
    "why": {
      "Freshness signal weak": "Поисковому роботу сложнее определить, когда страница обновилась."
    },
    "fix": {
      "Apply fix for K08": "Устраните проблему по проверке K08."
    }
  },
  "K09": {
    "title": "На URL из карты сайта нет внутренних ссылок",
    "why": {
      "Weak internal support": "Внутренняя перелинковка не помогает обнаружить эти страницы."
    },
    "fix": {
      "Apply fix for K09": "Устраните проблему по проверке K09."
    }
  },
  "K10": {
    "title": "Карта сайта не обновляется при добавлении контента",
    "why": {
      "Slow discovery": "Поисковые роботы обнаруживают новые страницы с задержкой."
    },
    "fix": {
      "Apply fix for K10": "Устраните проблему по проверке K10."
    }
  },
  "L01": {
    "title": "Весь сайт закрыт правилом Disallow: /",
    "why": {
      "Catastrophic; usually staging leak": "Обход сайта полностью запрещён. Такое правило часто остаётся после переноса с тестового сервера."
    },
    "fix": {
      "Apply fix for L01": "Устраните проблему по проверке L01."
    }
  },
  "L02": {
    "title": "Важные каталоги закрыты от обхода",
    "why": {
      "Sections uncrawlable": "Роботы не могут обходить эти разделы."
    },
    "fix": {
      "Apply fix for L02": "Устраните проблему по проверке L02."
    }
  },
  "L03": {
    "title": "Пути к CSS, JavaScript или другим ресурсам закрыты от обхода",
    "why": {
      "Rendering blocked": "Робот может не отрисовать страницу."
    },
    "fix": {
      "Apply fix for L03": "Устраните проблему по проверке L03."
    }
  },
  "L04": {
    "title": "Ошибки в шаблонах или подстановочных символах robots.txt",
    "why": {
      "Unintended blocking": "Правила могут блокировать непредусмотренные URL."
    },
    "fix": {
      "Apply fix for L04": "Устраните проблему по проверке L04."
    }
  },
  "L05": {
    "title": "robots.txt находится вне корня сайта или отдаётся с неверным Content-Type",
    "why": {
      "Ignored": "Поисковый робот может проигнорировать файл."
    },
    "fix": {
      "Apply fix for L05": "Устраните проблему по проверке L05."
    }
  },
  "L06": {
    "title": "В robots.txt отсутствует директива Sitemap",
    "why": {
      "Discovery hint absent": "Робот не получает подсказку о местонахождении карты сайта."
    },
    "fix": {
      "Apply fix for L06": "Устраните проблему по проверке L06."
    }
  },
  "L07": {
    "title": "Задано высокое значение Crawl-delay",
    "why": {
      "Slower crawl": "Обход может замедлиться у роботов, которые поддерживают эту директиву."
    },
    "fix": {
      "Apply fix for L07": "Устраните проблему по проверке L07."
    }
  },
  "M01": {
    "title": "Сайт работает без HTTPS",
    "why": {
      "Ranking + trust + browser warnings": "Браузеры могут предупреждать о небезопасном соединении. Это снижает доверие к сайту и может влиять на видимость в поиске."
    },
    "fix": {
      "Migrate to HTTPS.": "Переведите сайт на HTTPS."
    }
  },
  "M02": {
    "title": "Страница HTTPS загружает ресурсы по HTTP",
    "why": {
      "Security warnings, blocked resources": "Браузер может показать предупреждение или заблокировать загрузку ресурсов."
    },
    "fix": {
      "Change HTTP asset links to HTTPS or protocol-relative URLs.": "Укажите HTTPS в ссылках на ресурсы или используйте ссылки без указания протокола."
    }
  },
  "M03": {
    "title": "Отсутствует заголовок HSTS",
    "why": {
      "Downgrade-attack window": "Соединение уязвимо к принудительному переходу с HTTPS на HTTP."
    },
    "fix": {
      "Add a Strict-Transport-Security response header.": "Добавьте заголовок ответа Strict-Transport-Security."
    }
  },
  "M04": {
    "title": "Сертификат TLS недействителен, просрочен или скоро истечёт",
    "why": {
      "Access failure risk": "Посетители и роботы могут потерять доступ к сайту."
    }
  },
  "M05": {
    "title": "Ссылки на ресурсы без указания протокола (//host)",
    "why": {
      "Anti-pattern under HTTPS-everywhere": "При повсеместном использовании HTTPS лучше указывать схему явно."
    },
    "fix": {
      "Update protocol-relative URLs to use absolute HTTPS URLs.": "Замените ссылки без протокола на абсолютные URL с HTTPS."
    }
  },
  "M06": {
    "title": "Отсутствуют заголовки CSP, X-Content-Type-Options, X-Frame-Options или Referrer-Policy",
    "why": {
      "Hardening + best-practice audit": "Без этих заголовков браузер применяет меньше защитных ограничений."
    },
    "fix": {
      "Add the missing security headers (CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy).": "Добавьте отсутствующие заголовки CSP, X-Content-Type-Options, X-Frame-Options и Referrer-Policy."
    }
  },
  "M07": {
    "title": "Риск подмены вкладки у ссылок target=\"_blank\"",
    "why": {
      "Security": "Страница, открытая по ссылке, может получить доступ к исходной вкладке."
    },
    "fix": {
      "Add rel=\"noopener\" or rel=\"noreferrer\" to target=\"_blank\" links.": "Добавьте rel=\"noopener\" или rel=\"noreferrer\" к ссылкам с target=\"_blank\"."
    }
  },
  "M08": {
    "title": "HTTP-заголовки раскрывают версию сервера или ПО",
    "why": {
      "Info disclosure": "Версия ПО доступна из ответа сервера."
    },
    "fix": {
      "Strip version numbers from Server / X-Powered-By headers.": "Удалите номера версий из заголовков Server и X-Powered-By."
    }
  },
  "M09": {
    "title": "Версия WordPress видна в meta generator или readme.html",
    "why": {
      "Attack-surface disclosure": "Публичная версия WordPress раскрывает сведения об используемом ПО."
    },
    "fix": {
      "Remove readme.html and hide WP version.": "Удалите readme.html и скройте версию WordPress.",
      "Remove WordPress version from meta generator.": "Уберите версию WordPress из метатега generator."
    }
  },
  "M10": {
    "title": "Доступен XML-RPC или список пользователей через wp-json",
    "why": {
      "WP-specific hardening": "Стоит проверить настройки безопасности WordPress."
    }
  },
  "N01": {
    "title": "LCP выше 2,5 с (хорошо до 2,5 с, плохо выше 4 с)",
    "why": {
      "Slow perceived load; CWV": "Основной контент появляется медленно. LCP относится к Core Web Vitals.",
      "Slow perceived load; Core Web Vital": "Основной контент появляется медленно. LCP относится к Core Web Vitals."
    },
    "fix": {
      "Optimize the LCP element (image, hosting, render-blocking).": "Оптимизируйте элемент LCP: проверьте изображение, хостинг и ресурсы, блокирующие отрисовку."
    }
  },
  "N02": {
    "title": "INP выше 200 мс (хорошо до 200 мс, плохо выше 500 мс)",
    "why": {
      "Poor interactivity (replaced FID Mar-2024)": "Страница медленно реагирует на действия пользователя. INP заменил FID в марте 2024 года."
    },
    "fix": {
      "Reduce main-thread work / long tasks; break up heavy JS.": "Сократите работу в основном потоке. Разбейте длительные задачи и тяжёлый JavaScript."
    }
  },
  "N03": {
    "title": "CLS выше 0,1 (хорошо до 0,1, плохо выше 0,25)",
    "why": {
      "Layout instability; also agentic-critical": "Элементы страницы смещаются при загрузке, что мешает посетителям и ИИ-агентам."
    },
    "fix": {
      "Set width/height on media, reserve space for late content.": "Задайте ширину и высоту медиа и зарезервируйте место под элементы, которые загружаются позже."
    }
  },
  "N04": {
    "title": "Долгое ожидание первого байта (TTFB около 0,8 с или дольше)",
    "why": {
      "Server/host bottleneck": "Задержка может быть связана с сервером или хостингом."
    },
    "fix": {
      "Investigate server performance or caching.": "Проверьте производительность сервера и настройки кеширования."
    }
  },
  "N05": {
    "title": "CSS или JavaScript блокируют отрисовку",
    "why": {
      "Delays first paint": "Первое отображение страницы задерживается."
    },
    "fix": {
      "Add async/defer to scripts, inline critical CSS.": "Добавьте async или defer к подходящим скриптам. Встройте критический CSS в HTML."
    }
  },
  "N06": {
    "title": "CSS или JavaScript не минифицированы",
    "why": {
      "Wasted bytes": "Браузер загружает лишние данные."
    },
    "fix": {
      "Minify CSS/JS (e.g. a WP caching/optimization plugin).": "Минифицируйте CSS и JavaScript, например с помощью плагина кеширования или оптимизации WordPress."
    }
  },
  "N07": {
    "title": "Нет сжатия gzip или Brotli",
    "why": {
      "Wasted bytes": "По сети передаются лишние данные."
    },
    "fix": {
      "Enable gzip/brotli compression on the server/CDN.": "Включите сжатие gzip или Brotli на сервере либо CDN."
    }
  },
  "N08": {
    "title": "Для статических ресурсов нет кеширования или задан короткий срок",
    "why": {
      "Repeat-visit speed": "Повторные посещения загружаются медленнее."
    },
    "fix": {
      "Set long-lived Cache-Control/Expires on static assets.": "Настройте длительное кеширование статических ресурсов через Cache-Control или Expires."
    }
  },
  "N09": {
    "title": "Слишком большой DOM",
    "why": {
      "Slow render, harder machine parse": "Страница медленнее отрисовывается, а её структуру труднее автоматически обработать."
    },
    "fix": {
      "Reduce DOM complexity.": "Упростите структуру DOM."
    }
  },
  "N10": {
    "title": "Большой общий размер страницы (выше примерно 2–3 МБ)",
    "why": {
      "Speed": "Страница может загружаться медленнее."
    },
    "fix": {
      "Compress images, minify assets, and reduce payload.": "Сожмите изображения, минифицируйте ресурсы и уменьшите объём передаваемых данных."
    }
  },
  "N11": {
    "title": "Слишком много HTTP-запросов",
    "why": {
      "Speed": "Большое число запросов может замедлить загрузку."
    },
    "fix": {
      "Combine files, lazy-load images.": "Объедините подходящие файлы и отложите загрузку некритичных изображений."
    }
  },
  "N12": {
    "title": "Нет preconnect или preload для критически важных сторонних источников",
    "why": {
      "Speed opportunity": "Предварительное подключение или загрузка могут ускорить страницу."
    },
    "fix": {
      "Add <link rel=preconnect/preload> for critical third-party origins.": "Для критически важных внешних источников добавьте подходящий <link rel=preconnect> или <link rel=preload>."
    }
  },
  "N13": {
    "title": "При загрузке шрифта текст скрывается или меняется (FOIT/FOUT), font-display не задан",
    "why": {
      "Perceived speed + CLS": "Текст появляется с задержкой, а подмена шрифта может вызывать смещения."
    },
    "fix": {
      "Use font-display: swap.": "Используйте font-display: swap."
    }
  },
  "N14": {
    "title": "Слишком много сторонних скриптов аналитики, чата или рекламы",
    "why": {
      "Main-thread blocking": "Скрипты блокируют основной поток и замедляют отклик страницы."
    },
    "fix": {
      "Defer third-party scripts.": "Отложите выполнение сторонних скриптов."
    }
  },
  "O01": {
    "title": "Тег meta viewport отсутствует или настроен неверно",
    "why": {
      "Not mobile-usable": "Страницей неудобно пользоваться на мобильном устройстве."
    },
    "fix": {
      "Add a <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> tag to the <head>.": "Добавьте в <head> тег <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.",
      "Ensure the viewport meta tag contains width=device-width and initial-scale.": "Убедитесь, что в meta viewport указаны width=device-width и initial-scale."
    }
  },
  "O02": {
    "title": "Элементы для нажатия слишком малы или расположены слишком близко",
    "why": {
      "Mobile UX; usability signal": "На мобильном устройстве трудно точно нажать нужный элемент."
    },
    "fix": {
      "Make tap targets at least 44x44px with adequate spacing.": "Сделайте область нажатия размером не менее 44 × 44 пикселей и оставьте достаточно места между элементами."
    }
  },
  "O03": {
    "title": "Контент шире области просмотра и требует горизонтальной прокрутки",
    "why": {
      "Mobile UX": "Страницей неудобно пользоваться на мобильных устройствах.",
      "Mobile UX; horizontal scroll": "Горизонтальная прокрутка затрудняет просмотр на мобильном устройстве."
    },
    "fix": {
      "Use responsive layouts; avoid fixed widths beyond the viewport.": "Используйте адаптивную вёрстку. Избегайте фиксированной ширины, превышающей ширину области просмотра."
    }
  },
  "O04": {
    "title": "Слишком мелкий шрифт на мобильных устройствах",
    "why": {
      "Readability": "Текст трудно читать."
    },
    "fix": {
      "Use a base font size of at least 12–16px on mobile.": "На мобильных устройствах используйте базовый размер шрифта не менее 12–16 пикселей."
    }
  },
  "O05": {
    "title": "Основной контент отличается на мобильной и настольной версиях",
    "why": {
      "Content missing on mobile render": "Часть контента отсутствует после отрисовки мобильной версии.",
      "Content missing on mobile render (mobile-first index)": "Часть контента отсутствует в мобильной версии, которую поисковик использует при индексации mobile-first."
    },
    "fix": {
      "Ensure the mobile render exposes the same primary content as desktop.": "Убедитесь, что после отрисовки на мобильном экране доступен тот же основной контент, что и на настольном."
    }
  },
  "O06": {
    "title": "Навязчивые полноэкранные окна или вставки на мобильных устройствах",
    "why": {
      "Ranking penalty risk": "Такие окна могут ухудшить позиции страницы в мобильном поиске."
    },
    "fix": {
      "Remove intrusive full-screen interstitials/pop-ups on mobile.": "Уберите навязчивые полноэкранные вставки и всплывающие окна на мобильных устройствах."
    }
  },
  "O07": {
    "title": "Ресурсы блокируются только для мобильного User-Agent",
    "why": {
      "Cloaked rendering issue": "Содержимое после отрисовки может различаться в зависимости от User-Agent.",
      "Cloaked rendering issue on mobile UA": "Мобильный робот может увидеть иную страницу из-за недоступных ресурсов."
    },
    "fix": {
      "Unblock resources needed to render for the mobile crawler.": "Разрешите мобильному роботу загружать ресурсы, необходимые для отрисовки."
    }
  },
  "P01": {
    "title": "Основной контент появляется в DOM только после отрисовки",
    "why": {
      "AI crawlers (no JS) miss it; Google delay": "Роботы без JavaScript его не увидят. Google может обнаружить его с задержкой."
    },
    "fix": {
      "Implement SSR or prerendering so primary content is in the raw HTML response.": "Настройте серверную отрисовку (SSR) или предварительную генерацию, чтобы основной контент был в исходном HTML ответа."
    }
  },
  "P02": {
    "title": "Внутренние ссылки добавляются только JavaScript",
    "why": {
      "Discovery via render only": "Робот обнаружит ссылки только после выполнения JavaScript."
    },
    "fix": {
      "Include internal links in the raw HTML response for better crawler discovery.": "Включите внутренние ссылки в исходный HTML ответа, чтобы роботы обнаруживали их сразу."
    }
  },
  "P03": {
    "title": "Title, description, canonical или robots различаются до и после отрисовки",
    "why": {
      "Indexing ambiguity": "Поисковики получают неоднозначные сигналы для индексации."
    },
    "fix": {
      "Ensure title, meta description, robots, and canonical tags match exactly between raw and rendered HTML.": "Проверьте, чтобы title, meta description, robots и canonical точно совпадали в исходном и отрисованном HTML."
    }
  },
  "P04": {
    "title": "Ошибка JavaScript или сбой загрузки ресурсов блокирует отрисовку",
    "why": {
      "Blank/partial render": "Страница отображается пустой или неполной."
    },
    "fix": {
      "Fix the JavaScript errors preventing a clean render.": "Исправьте ошибки JavaScript, которые мешают полной отрисовке."
    }
  },
  "P05": {
    "title": "Долгая отрисовка или гидратация",
    "why": {
      "Slow indexing + agentic latency": "Поисковая обработка и действия ИИ-агентов могут замедлиться."
    },
    "fix": {
      "Reduce hydration/render time (code-split, defer non-critical JS).": "Сократите время отрисовки и гидратации: разделите код и отложите некритичный JavaScript."
    }
  },
  "P06": {
    "title": "Маршрутизация только на клиенте, без SSR или предварительной генерации",
    "why": {
      "Whole-site render dependency": "Доступность контента всего сайта зависит от отрисовки на клиенте."
    },
    "fix": {
      "Add SSR/prerendering so content is present in the response HTML.": "Настройте SSR или предварительную генерацию, чтобы контент присутствовал в HTML ответа."
    }
  }
};
