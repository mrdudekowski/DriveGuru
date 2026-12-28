# Единая система контактных форм — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Унифицировать активные формы и открыть прямые контакты без отправки заявки.

**Architecture:** Существующий LeadForm остаётся общей формой, контекст нормализуется в отдельном модуле. Страницы управляют выбором услуги и переходом к форме; сервис leadSubmission отвечает за подтверждение и повторы. Маршрут расчёта сохраняет редирект на прайс.

**Tech Stack:** React 19, Vike, Vite, CSS tokens, Vitest, Testing Library.

**Spec:** ../specs/2026-12-23-contact-forms-design.md

**Статус:** дизайн утверждён; выполнено в этой сессии с независимым итоговым ревью. Отчёт: ../contact-forms-implementation-report-2026-12-23.md. Продуктовые коммиты отложены: затронутые файлы содержали значительные предшествующие пользовательские изменения, они сохранены. Полный набор имеет те же 10 исходных сбоев; целевые 37 проверок и сборки прошли.

## Global Constraints

- Telegram, WhatsApp и телефон — обычные ссылки на адреса из src/data/contacts.js, доступны при idle, pending, error и success, а также без JavaScript.
- Сохраняем редирект /rasschet/ → /stoimost/#ceny.
- Не подключаем заново старые формы.
- Существующие незакоммиченные изменения сохранить; коммитить только собственные изменения после просмотра diff.
- Success только после подтверждения API; прямой контакт не вызывает цель zayavka.
- Серверную атрибуцию source внедрять только после проверки контракта /send.php.
- Новые зависимости не нужны. Реальные заявки при автоматической проверке не отправлять.

## Review Focus

- Контакты при пустых/невалидных полях и pending/error/success: переход всегда доступен, submitLead и аналитика заявки не вызываются — Task 1.
- Смена сертификата после успеха и во время pending: новая заявка возможна только с однозначным контекстом — Task 2/4.
- Неизвестные/повторяющиеся query-параметры, подменённая цена и SSR: резюме и payload согласованы, hydration без расхождений — Task 2/3.
- Ширина 360 px, длинное резюме, клавиатура и мобильная навигация: поля, ошибки и контакты доступны — Task 5.
- Статическая сборка без API и отключённый JS: прямые ссылки работают, нет обещания отправки через отсутствующий обработчик — Task 1/5.

## Карта файлов

| Файл | Ответственность |
| --- | --- |
| src/features/lead/LeadForm.jsx, .css | Общая форма, состояния, доступные прямые контакты |
| src/features/lead/SubmissionStatus.jsx | Единый текст статуса |
| src/features/lead/leadContext.js (новый) | Контекст из URL/сертификата и публичное резюме |
| pages/stoimost/+Page.jsx, pricing-page.css | Вход из URL, единая компоновка, согласованная коробка |
| pages/podarki/+Page.jsx, podarki.css | Выбор сертификата, переход и фокус, общий контекст |
| src/data/navigation.js и реально подключённые CTA | Честная надпись и прямой переход к прайсу |
| src/features/quiz/sourceInteractions.js | Только при необходимости синхронизации активного прайса; не удалять файл |
| tests/LeadForm.test.jsx, GiftCertificates.test.jsx | Поведенческие регрессии формы/сертификатов |
| tests/LeadContext.test.js, PricingLeadForm.test.jsx (новые) | Нормализация и контекст прайса |
| tests/Stage26PricingContracts.test.js | Сохранение маршрута и актуальные CTA |

## Task 1: Прямые контакты и общий цикл заявки

**Files:** LeadForm.jsx, SubmissionStatus.jsx, tests/LeadForm.test.jsx. Конфигурация доступности отправки — в LeadForm через prop submissionAvailable с default из конфигурации сборки; существующий GitHub Pages fallback сохраняется.

**Interfaces:** LeadForm({ source, leadData = {}, headingLevel = 3, onSuccess, submissionAvailable }) → React section. onNavigate больше не нужен; сначала найти все вызовы. Сервис submitLead(payload) и его контракт не менять.

- [ ] Обновить существующие тесты messenger handoff: заменить ожидание POST/clipboard на канонический href, отсутствие preventDefault, отсутствие submitLead/markLeadGoal/trackLeadChannel/clipboard. Проверить обе ссылки с пустыми полями и при error/success; pending с управляемым Promise. Проверить отсутствие ошибок валидации после клика.
- [ ] Добавить проверки: повторный submit во время pending вызывает транспорт один раз; reject сохраняет имя, телефон и согласие; resolve показывает точный текст «Заявка принята. Администратор свяжется с тобой по указанному телефону.»; submissionAvailable=false показывает контакты и пояснение до попытки отправки.
- [ ] Запустить `npx vitest run tests/LeadForm.test.jsx`, убедиться, что новые требования падают по ожидаемой причине.
- [ ] Удалить submitToMessenger/createMessengerMessage, messenger successMode и зависимость onNavigate из активной формы. Прямые ссылки рендерить без обработчиков. Кнопка idle «Оставить заявку», pending «Отправляем…». Сохранить обработку обычной отправки и consent. Обновить SubmissionStatus на единый текст.
- [ ] Повторить целевой тест, затем просмотреть diff. Отдельно проверить, что нет новых вызовов form conversion по внешним ссылкам.
- [ ] Зафиксировать только собственные изменения: `fix: open form contact links directly`.

## Task 2: Один контекст для резюме и отправки

**Files:** новый leadContext.js, LeadForm.jsx, tests/LeadContext.test.js, tests/LeadForm.test.jsx; данные prices.js/giftCertificates.js читаются, условия услуг не переписываются.

**Interfaces:** resolvePricingLeadContext(params: URLSearchParams) и resolveGiftLeadContext(offer: GiftCertificate | null) возвращают `{ key, title, summary: string[], leadData: { goal?, box?, exp?, price?, group?, service?, serviceDetails? } }`. Дополнить LeadForm prop context этого типа, заменив построение заголовка по строковым includes; headingLevel остаётся. Сначала найти и мигрировать все активные вызовы.

- [ ] Тестировать соответствие beginner automatic=69 000 ₽, beginner manual=71 000 ₽, experience=49 000 ₽; price=1 из URL не меняет цену; trial-drive содержит 60 минут/1 000 ₽; mobile-contract не придумывает стоимость; неизвестные значения дают обычное обучение. При повторном параметре использовать первое значение URLSearchParams.get. group без подтверждённого источника исключать. Три сертификата получают свои title/summary, null — общий сертификат.
- [ ] Добавить rerender-тест формы: смена context.key после success сохраняет имя/телефон, сбрасывает статус и согласие; callback onSuccess относится к исходному контексту. Зафиксировать, что pending блокирует смену контекста через действия страницы (Task 4), а не блокирует прямые ссылки.
- [ ] Выполнить целевые тесты до реализации и проверить ожидаемые падения.
- [ ] Реализовать нормализаторы и резюме над полями. Для сброса статуса использовать key контекста, а не идентичность объекта на каждом рендере. При pending связывать запрос со снимком исходного контекста. Удалить дублирующие подписи выбранной услуги со страниц при их миграции.
- [ ] Проверить доступный серверный контракт по документации/исходникам. Если подтверждён — описать допустимый source и проверить передачу; иначе оставить payload совместимым и отметить серверную атрибуцию как ограничение в отчёте. Не добавлять поле в надежде, что сервер его примет.
- [ ] Запустить `npx vitest run tests/LeadContext.test.js tests/LeadForm.test.jsx tests/leadSubmission.test.js`. Просмотреть diff и зафиксировать `refactor: share lead request context`.

## Task 3: Прайс и маршруты входа

**Files:** pages/stoimost/+Page.jsx, pricing-page.css, src/data/navigation.js, активные CTA, при необходимости sourceInteractions.js; tests/PricingLeadForm.test.jsx и Stage26PricingContracts.test.js.

**Interfaces:** Страница получает query из Vike pageContext.urlParsed.searchOriginal либо эквивалентного документированного SSR-совместимого API текущей версии; передаёт URLSearchParams в resolvePricingLeadContext. Точный доступный API сверить с локальными типами Vike. Не читать window в render с другим SSR fallback.

- [ ] Тестировать URL для двух коробок и специальных услуг: одинаковый контекст на сервере и клиенте, выбранный переключатель соответствует URL, href карточки и резюме содержат одну коробку. Проверить отсутствие квиза на прайсе и сохранение редиректа /rasschet/.
- [ ] Перед изменением CTA пройти импорты; активные «Рассчитать стоимость» заменить на «Посмотреть цены», href=/stoimost/#ceny. Существующие неиспользуемые компоненты не подключать. Тестировать данные headerCtaLink и активные кнопки, а не неиспользуемые шаблоны.
- [ ] Выполнить новые тесты, проверить падения, затем мигрировать страницу на resolvePricingLeadContext и синхронизировать начальное состояние переключателя с box. Обеспечить переключение прайса без сброса полей формы.
- [ ] Центрировать форму max-width:42rem в общем контейнере; удалить двухколоночное размещение и пустую колонку. Настроить scroll-margin для #request с учётом шапки.
- [ ] Выполнить `npx vitest run tests/PricingLeadForm.test.jsx tests/Stage26PricingContracts.test.js tests/LeadForm.test.jsx`. Просмотреть diff и зафиксировать `fix: align pricing request context and entry links`.

## Task 4: Выбор подарка и переход к форме

**Files:** pages/podarki/+Page.jsx, podarki.css, tests/GiftCertificates.test.jsx.

**Interfaces:** selected: GiftCertificate | null, initial=null; resolveGiftLeadContext(selected). LeadForm сообщает родителю pending через новый callback onPendingChange(boolean), вызываемый только при изменении pending; в cleanup восстанавливать false. pending отключает кнопки выбора, прямые ссылки доступны.

- [ ] Добавить проверки: изначально общий сертификат; каждая из трёх кнопок выбирает правильный контекст, вызывает scrollIntoView и фокусирует заголовок; повторный выбор сохраняет данные; пока pending выбор disabled; после reject доступен. Тест перехода должен проверять и фокус, а не только вызов scrollIntoView. При reduced motion behavior=auto, иначе smooth.
- [ ] Выполнить тест до реализации, проверить ожидаемое падение.
- [ ] Заменить вложенный main на div; мигрировать selected/context. После обновления selected переводить к заголовку формы с preventScroll при focus, учитывая шапку. Согласовать disabled выбора с onPendingChange. Не сбрасывать всю форму через React key: это удалит введённые данные.
- [ ] Выполнить `npx vitest run tests/GiftCertificates.test.jsx tests/LeadForm.test.jsx tests/LeadContext.test.js`. Проверить diff и зафиксировать `fix: guide certificate selection to shared request form`.

## Task 5: Единые стили и приёмка

**Files:** LeadForm.css, pricing-page.css, podarki.css; общие layout/mobile styles менять только при подтверждённом перекрытии. Проверки ширин выполнять в браузере.

**Interfaces:** общий класс lead-form управляет типографикой, полями, ошибками, состояниями и контактами. Родительская секция управляет шириной/наружными отступами; форма не добавляет дублирующую границу/наружный отступ.

- [ ] Применить токены: max-width 42rem, заголовок 32–40/28–32 px, поля/кнопка min-height 56 px, контакты min-height 44 px; поля две колонки от 48rem, ниже одна; кнопка mobile 100%. Убрать устаревшие активные overrides, влияющие на общую форму, не чистить весь legacy CSS.
- [ ] Проверить обе страницы при 360/390/768/1280 px: общий запрос, длинный выездной контекст, три подарка; отсутствие overflow, пустой колонки и обрезанных ошибок. На прайсе проверить реальные клики карточек и якоря. Проверить Tab/Shift+Tab, Enter, фокус первой ошибки и заголовка после выбора подарка; reduced motion. Проверить мобильную нижнюю навигацию в viewport, fullPage screenshot сам по себе не доказывает перекрытие фиксированным элементом.
- [ ] Проверить idle/pending/error/success через заглушку транспорта в локальной тестовой среде. Без JS проверить href контактов. Для статической конфигурации без API проверить пояснение и отсутствие доступной отправки. Реальную мобильную клавиатуру проверять отдельно при наличии устройства; отсутствие проверки указать.
- [ ] Выполнить `npm test` и `npm run build`. Учитывать существующие ошибки отдельно; не ослаблять проверки ради зелёного результата. Проверить, что static output корректно включает /podarki/, контакты и редирект, если финализатор путей требует расширения — изменить его адресно.
- [ ] Самостоятельно проверить итоговый diff по spec: прямые контакты, контекст, состояния, SSR, адаптивность. Коммитить собственные изменения стилей/проверок: `style: unify request forms across routes`.
- [ ] Передать отчёт с фактическими проверками и ограничениями: не заявлять подтверждённую production-доставку или внедрённый source при недоступном backend. Публикация не входит в эту подготовку.

## Самопроверка плана

Прямые ссылки и отправка покрыты Task 1; контекст и смена состояния — Task 2; маршруты и прайс — Task 3; подарки — Task 4; общая визуальная система и сборка — Task 5. Серверный контракт имеет явную ветку при недоступности. Неиспользуемые квизы не восстанавливаются. Существующие тесты старого messenger handoff необходимо заменить проверками нового пользовательского поведения.
