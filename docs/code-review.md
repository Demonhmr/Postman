# Code Review: mypostman.ru

**Дата:** 2025-07-16  
**Проект:** /root/mypostman-project/raw-site/mypostman.ru/  
**Файлы:** index.html, privacy.html, css/style.css (874 строки), js/main.js (132 строки), 8 JPEG изображений (~980 KB)  
**Стек:** Статичный HTML/CSS/JS, шрифт Nunito (Google Fonts), Yandex.Metrika, Planfix Webhook

---

## Сводка

| Категория | Blocker | Suggestion | Nit |
|-----------|---------|------------|-----|
| 1. HTML/CSS валидность | 1 | 2 | 3 |
| 2. Адаптивность | 0 | 2 | 1 |
| 3. Доступность | 1 | 3 | 1 |
| 4. Производительность | 1 | 3 | 1 |
| 5. SEO | 1 | 3 | 0 |
| 6. Консистентность стилей | 0 | 2 | 2 |
| 7. Формы | 1 | 2 | 0 |
| 8. Безопасность | 1 | 1 | 0 |
| **Итого** | **6** | **18** | **8** |

---

## 1. Валидность HTML/CSS (W3C standards)

### 🔴 BLOCKER

**B1.1 — Inline-стили повсеместно (index.html)**  
~20+ элементов используют `style="..."` вместо классов. Примеры: строки 45, 61, 71, 83-84, 88, 92-93, 122, 139, 159-160, 165, 172, 180, 187-189, 200, 228, 273, 276, 297, 309, 317-322. Это нарушает принцип разделения слоёв (structure vs presentation), делает поддержку сложной, а переопределения — каскадно-непредсказуемыми.

**Решение:** Вынести все inline-стили в CSS-классы. Для разовых значений использовать utility-классы (`.text-primary`, `.bg-highlight`, `.mb-0` и т.д.).

### 🟡 SUGGESTION

**S1.1 — `<html lang="ru">` но часть контента на английском**  
Marquee (строки 112-115) содержит `LONDON • TOKYO • NEW YORK • PARIS • BERLIN • DUBAI • SYDNEY`. Это не ошибка, но для валидатора смешение языков без `lang` атрибутов на отдельных элементах — замечание.

**S1.2 — Missing `<meta name="description">` в `<head>`**  
Строка 7: только `<title>`. Нет `<meta name="description" content="...">`, что критично для SEO и отображения в поисковой выдаче.

### 💭 NIT

**N1.1 — `index.html#` вместо `index.html` или `/`**  
Навигационные ссылки (строки 37, 41-43, 57-61, 75) используют `href="index.html#how"` вместо `href="#how"`. При нахождении на главной странице `index.html#` избыточно и может вызвать перезагрузку.

**N1.2 — Пустые строки в HTML**  
Строки 99-100, 326-327: лишние пустые строки без причины.

**N1.3 — `type="text/javascript"` на скрипте Metrika**  
Строка 18: `type="text/javascript"` избыточен в HTML5, по умолчанию `text/javascript`.

---

## 2. Адаптивность (mobile, tablet, desktop)

### 🟡 SUGGESTION

**S2.1 — Брейкпоинт 600px для мобильного меню, но 1024px для сетки**  
Между 601px и 1024px hamburger скрыт (`display: none` при >600px), а `.nav-links` тоже видна, но бенто-сетка уже одноколоночная (с 1024px). На планшетах 768px навигация может быть тесной. Нет промежуточного брейкпоинта для tablet.

**Решение:** Добавить `@media (max-width: 768px)` с уменьшением шрифтов и отступов.

**S2.2 — `.hero` min-height: 100vh + padding-top: 160px**  
На мобильных с address bar 100vh может превышать видимую область. Контент hero может обрезаться.  
**Решение:** Использовать `min-height: 100svh` (small viewport height) или `min-height: 100dvh`.

### 💭 NIT

**N2.1 — `cases-grid` горизонтальный скролл без индикатора**  
На мобильных горизонтальный скролл кейсов неочевиден без визуальной подсказки (стрелки, dots). Пользователь может не понять, что можно свайпать.

---

## 3. Доступность (a11y)

### 🔴 BLOCKER

**B3.1 — FAQ accordion не доступен с клавиатуры**  
`main.js` строки 69-95: клик на `.faq-question` переключает `.active`, но элементы `<div class="faq-question">` не являются интерактивными (`<button>` или `[role="button"]`), нет `tabindex`, нет обработчика `keydown` для Enter/Space. Пользователи с клавиатурой и скринридеры не могут управлять accordion.

**Решение:** Заменить `<div class="faq-question">` на `<button class="faq-question" aria-expanded="false">`, обновлять `aria-expanded` при переключении, обернуть ответ в `<div role="region">`.

### 🟡 SUGGESTION

**S3.1 — Hamburger button без `aria-expanded`**  
Строка 46: `<button class="hamburger" aria-label="Menu">` — есть `aria-label`, но нет `aria-expanded="false"` и связи с `.mobile-menu` через `aria-controls`.

**S3.2 — `.mobile-close` (×) без aria-label**  
Строка 55: `<button class="mobile-close">&times;</button>` — нет `aria-label="Закрыть меню"`. Скринридер прочитает буквально знак умножения.

**S3.3 — Изображения: alt-тексты неинформативны**  
- Строка 96: `alt="Card Preview"` — что за открытка?  
- Строка 190: `alt="Fun Postcard"` — не описывает содержание.  
- Строки 206-221: `alt="Кейс 1"`, `alt="Кейс 2"` и т.д. — номера не несут смысла для скринридера.  
**Решение:** Использовать описательные alt: "Открытка с логотипом мероприятия", "Пример открытки: городской пейзаж" и т.д.

### 💭 NIT

**N3.1 — `<img>` Metrika noscript с `alt=""`**  
Строка 28: `alt=""` — корректно для декоративного счётчика, но можно уточнить `aria-hidden="true"`.

---

## 4. Производительность

### 🔴 BLOCKER

**B4.1 — pc_21.jpg: 277 KB, 1280×879, baseline JPEG**  
Самый тяжёлый ресурс на странице. Остальные изображения 62-158 KB при 800px. pc_21.jpg выделяется: разрешение 1280px при baseline-кодировании. При `flex: 0 0 350px` отображается на 350px шириной — 3.6x oversize.

**Решение:**
1. Ресайз до ~800px по ширине.
2. Конвертировать в WebP (экономия 30-50%).
3. Добавить `<picture>` с fallback:
```html
<picture>
  <source srcset="assets/images/pc_21.webp" type="image/webp">
  <img src="assets/images/pc_21.jpg" alt="..." loading="lazy" decoding="async">
</picture>
```

### 🟡 SUGGESTION

**S4.1 — Google Fonts: blocking render**  
Строка 11: `<link href="https://fonts.googleapis.com/css2?...">` без `media="print" onload="this.media='all'"` или preload. Шрифт блокирует первую отрисовку. `font-display: swap` указан в CSS, но CSS-файл с `@font-face` загружается синхронно.

**Решение:**
```html
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"></noscript>
```

**S4.2 — CSS не минифицирован (17.9 KB, 874 строки)**  
`css/style.css` содержит комментарии и избыточные пробелы. Минификация даст ~4-5 KB экономии (30%).

**S4.3 — JS не минифицирован (5.2 KB, 132 строки)**  
`js/main.js` содержит `console.log`, комментарии и избыточные отступы.

**Решение:** Использовать `cssnano` + `terser` (или `esbuild`) в build-шаге. Добавить `.min.css` / `.min.js` и подключать их.

### 💭 NIT

**N4.1 — `console.log` в production**  
`main.js` строка 2: `console.log('✅ DOMContentLoaded...')`. Убрать из production-сборки.

---

## 5. SEO

### 🔴 BLOCKER

**B5.1 — Нет `robots.txt` и `sitemap.xml`**  
Файлы отсутствуют в корне сайта. Поисковые роботы не видят карту сайта.

**Решение:** Создать `robots.txt`:
```
User-agent: *
Allow: /
Sitemap: https://mypostman.ru/sitemap.xml
```
И `sitemap.xml` со списком страниц (index.html, privacy.html).

### 🟡 SUGGESTION

**S5.1 — Нет `<meta name="description">`**  
Уже отмечено в S1.2. Без description поисковики генерируют сниппет из контента, что непредсказуемо.

**S5.2 — Нет `<link rel="canonical">`**  
Нет canonical URL. При доступности сайта по `www.mypostman.ru` и `mypostman.ru` — дублирование контента.

**S5.3 — Нет Schema.org разметки**  
Нет JSON-LD для `LocalBusiness` / `Organization` / `Service`. Для сервиса отправки открыток хорошо подойдёт:
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Мой почтальон",
  "description": "Маркетинг, который можно потрогать — отправка открыток с мероприятий по всему миру",
  "areaServed": "Worldwide",
  "url": "https://mypostman.ru",
  "telephone": "+79029926066",
  "email": "info@MyPostman.ru"
}
</script>
```

### 🟡 SUGGESTION

**S5.4 — Нет Open Graph / Twitter Card тегов**  
При шеринге в соцсетях не будет превью. Добавить:
```html
<meta property="og:title" content="Мой почтальон — Маркетинг, который можно потрогать">
<meta property="og:description" content="...">
<meta property="og:image" content="https://mypostman.ru/assets/images/postcard-1_web.jpg">
<meta property="og:url" content="https://mypostman.ru">
<meta property="og:type" content="website">
```

---

## 6. Консистентность стилей

### 🟡 SUGGESTION

**S6.1 — Смешение inline-стилей и CSS-классов**  
Одни и те же свойства задаются по-разному:  
- Цвет текста: `style="color: var(--c-primary);"` (строки 71, 124, 151, 201, 232, 277) vs CSS-классы.  
- Background: `style="background: var(--c-highlight);"` (строки 139, 165) vs CSS-классы.  
Нет единого подхода. BEM не применяется.

**Решение:** Определить utility-классы:
```css
.text-primary { color: var(--c-primary); }
.text-secondary { color: var(--c-secondary); }
.bg-highlight { background: var(--c-highlight); }
.bg-surface { background: var(--c-surface); }
```

**S6.2 — Дублирование переменных в privacy.html**  
Строки 12-21: `:root` блок дублирует часть переменных из основного CSS, но не все (`--c-green`, `--c-highlight`, `--c-secondary` отсутствуют). При изменении палитры в основном CSS privacy.html останется несогласованным.

**Решение:** Подключить `css/style.css` в privacy.html или вынести общие переменные в отдельный `css/tokens.css`.

### 💭 NIT

**N6.1 — Magic numbers в CSS**  
`transform: scale(0.75)` (строка 397), `transform: scale(0.85) rotate(-2deg)` (строка 762) — без переменных. При необходимости изменить масштаб придётся искать по файлу.

**N6.2 — Закомментированный код в main.js**  
Строки 77-83: закомментированный accordion-код. Удалить или вынести в отдельную опцию.

---

## 7. Формы

### 🔴 BLOCKER

**B7.1 — Webhook URL: данные в query string, POST не используется**  
`main.js` строки 110-117:
```javascript
const webhookUrl = `https://novak.planfix.ru/webhook/get/mypostman?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&message=${encodeURIComponent(message)}`;
const img = new Image();
img.src = webhookUrl;
fetch(webhookUrl, { mode: 'no-cors' })
```

Проблемы:
1. **GET-запрос с персональными данными (имя, email, сообщение) в URL** — данные попадают в логи серверов (Planfix, CDN, прокси), в историю браузера, кэш. Нарушает 152-ФЗ "О персональных данных".
2. **Двойная отправка** (`Image` + `fetch`) — запрос уходит дважды, в Planfix могут создаваться дубли заявок.
3. **Нет обработки ответа** — `mode: 'no-cors'` скрывает статус. Пользователь видит "Спасибо!" даже если webhook упал.
4. **Нет honeypot** — нет защиты от спам-ботов.

**Решение:**
```javascript
const webhookUrl = 'https://novak.planfix.ru/webhook/get/mypostman';
const payload = new URLSearchParams({ name, email, message });

fetch(webhookUrl, {
  method: 'POST',
  body: payload,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
})
.then(response => {
  if (!response.ok) throw new Error('Webhook failed');
  // show success
})
.catch(err => {
  // show error, don't fake success
});
```

### 🟡 SUGGESTION

**S7.1 — Нет серверной валидации /honeypot**  
Форма отправляется через JS, но нет honeypot-поля или CAPTCHA. Боты могут спамить webhook.

**Решение:** Добавить скрытое поле:
```html
<input type="text" name="website" style="display:none" tabindex="-1" autocomplete="off">
```
И проверять в JS: если `website` заполнено — не отправлять.

**S7.2 — Нет валидации email на стороне клиента (помимо `type="email"`)**  
`type="email"` даёт базовую проверку HTML5, но нет визуального фидбека при ошибке (красная рамка, сообщение). `required` есть, но `:invalid` стиль не определён в CSS.

---

## 8. Безопасность

### 🔴 BLOCKER

**B8.1 — Webhook URL раскрывает данные через GET (повтор B7.1)**  
Персональные данные клиентов (имя, email, сообщение) передаются в URL query string и логируются на всех промежуточных узлах. Это прямое нарушение 152-ФЗ и GDPR (если есть иностранные пользователи).

### 🟡 SUGGESTION

**S8.1 — Inline-скрипт Yandex.Metrika без CSP**  
Строки 18-26: inline `<script>` в `<head>`. Если позже включить Content Security Policy, Metrika сломается.  
**Решение:** Либо вынести в внешний JS-файл, либо добавить `nonce` в CSP. Также можно подключить Metrika через `async`:
```html
<script async src="https://mc.yandex.ru/metrika/tag.js?id=106592020"></script>
```

### 💭 NIT

**N8.1 — Email/телефон в HTML без защиты от скрейпинга**  
Строки 319-320: `info@MyPostman.ru` и `+7 902 992-60-66` в открытом виде. Email-боты соберут.  
**Решение:** Использовать JS-генерацию email или CSS-обфускацию (`info` + `@` + `MyPostman.ru`).

---

## Сводный план исправления (по приоритету)

### Немедленно (blockers)

1. **B7.1 / B8.1** — Перевести webhook на POST, убрать GET-параметры с персональными данными.
2. **B3.1** — Сделать FAQ accordion доступным (button + aria-expanded + keyboard).
3. **B5.1** — Добавить robots.txt и sitemap.xml.
4. **B4.1** — Оптимизировать pc_21.jpg (ресайз + WebP).
5. **B1.1** — Вынести inline-стили в CSS-классы.
6. **S1.2 / S5.1** — Добавить `<meta name="description">`.

### В ближайший спринт (suggestions)

7. Добавить Open Graph + canonical + Schema.org.
8. Минифицировать CSS/JS, убрать console.log.
9. Добавить honeypot в форму.
10. Добавить `font-display: swap` preload для Google Fonts.
11. Промежуточный брейкпоинт 768px для планшетов.
12. Описательные alt-тексты для всех изображений.
13. Вынести переменные privacy.html в общий CSS.

### Когда будет время (nits)

14. Убрать `index.html#` → `#` в навигации.
15. Удалить закомментированный код.
16. Заменить magic numbers на CSS-переменные.
17. Добавить `aria-label` на mobile-close.
18. Использовать `100svh` / `100dvh` вместо `100vh`.

---

## Приложение: Структура файлов

```
raw-site/mypostman.ru/
├── index.html          (17.8 KB, 330 строк)
├── privacy.html        (5.9 KB, 117 строк)
├── css/
│   └── style.css       (17.9 KB, 874 строк)
├── js/
│   └── main.js         (5.2 KB, 132 строки)
└── assets/
    └── images/
        ├── pc_21.jpg           (277 KB, 1280×879) ← oversized
        ├── pc_22_web.jpg       (109 KB, 800×577)
        ├── pc_23_web.jpg        (86 KB, 800×537)
        ├── pc_25_web.jpg       (110 KB, 800×537)
        ├── pc_26_web.jpg        (73 KB, 800×496)
        ├── pc_27_web.jpg        (85 KB, 800×537)
        ├── postcard-1_web.jpg  (158 KB, 662×955)
        └── postcard-2_web.jpg   (62 KB, 800×800)
```

**Общий вес страницы (первая загрузка):** ~1.1 MB (HTML 18 KB + CSS 18 KB + JS 5 KB + шрифт Nunito ~40 KB + изображения ~980 KB).  
**Рекомендуемый целевой вес:** < 600 KB после оптимизации изображений (WebP) и минификации.
