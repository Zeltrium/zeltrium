# Публикация

## Локальный просмотр
Анимации грузятся из `assets/lottie/ui.txt` и `ai.txt`, чат на первом экране — из `assets/rive/`; браузер блокирует это при открытии через `file://`.
Запусти локальный сервер в папке репозитория и открой http://localhost:8000:

    python3 -m http.server 8000

GoatCounter не считает localhost, поэтому локальные просмотры в статистику не попадают.

## Выкладка
GitHub Pages показывает ветку `main`. Изменения идут через pull request, мержит Роман,
и через минуту-две сайт обновится на https://zeltrium.com.

## Free 5
Обычное скачивание, без почты: `downloads/zeltrium-free-5.zip`. Анимации скопированы без изменений из
`packs\lottie-ui-micro-interactions\zeltrium-ui-micro-interactions-v2.0` (json и lottie, тёмные и светлые,
success, error, copy, like, refresh), плюс свои README.txt, LICENSE.txt и превью; собирает
`tools\build\free-5\build_free5_v2.0.py`. Имя файла остаётся `zeltrium-free-5.zip`, чтобы кнопка и счётчик работали.
Ссылка на паки в этих двух файлах — https://zeltrium.com/full: GoatCounter считает переход, дальше — `#pricing`.
Меняется пак — пересобери zip этим скриптом и сохрани эту ссылку.

## Аналитика (GoatCounter)
`assets/js/goatcounter-count.js` подключён на всех страницах и шлёт данные в
https://zeltrium.goatcounter.com. Клики считаются по `data-goatcounter-click`:
`download-free-5`, `custom-pill`, `nav-pricing`, `gumroad-ai`, `gumroad-bundle`, `gumroad-ui`, `custom-brief`, `custom-linkedin`, `about-brief`,
`about-linkedin`, `contact-mail`, `contact-linkedin` и ссылки `behance-*`. Переходы из файлов бесплатного пака
видны как страница `/full/`.
Если меняешь, что собирается, обнови раздел 4 в `privacy.html`.

## Замена анимаций
Замени файл в паке и пересобери `assets/lottie/ui.txt` или `ai.txt`: тёмный набор,
закодировано XOR-ключом из script.js и base64.

## Чат на первом экране (Rive)
`hero.js` играет два файла из `assets/rive/`: `ai_status.riv` (артборд `ai_status`, машина `status`,
view model `AiStatus`, enum `stage`: idle | thinking | searching | typing) и `ai_send_stop.riv` (артборд `ai_send_stop`,
машина `send_stop`, view model `SendStop`, булевы `isGenerating` и `isReady`). Рантайм Rive (`rive.js` + `rive.wasm`, MIT) —
наша копия, грузится через секунду после страницы или сразу, когда трогают чат.
Заменить анимацию — экспортируй новый .riv под тем же именем и с теми же именами внутри.

## Файлы для dev.to
`free/like.json` (тёмный набор) и `free/like-light.json` (светлый) — на них ссылаются уроки на dev.to: пути не менять.
