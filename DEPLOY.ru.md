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
`products\pack-1-ui-30\release\zeltrium-ui-micro-interactions-v2.0` (json и lottie, тёмные и светлые,
success, error, copy, like, refresh), плюс свои README.txt, LICENSE.txt и превью; собирает
`products\free-5\scripts\build_free5_v2.0.py`. Имя файла остаётся `zeltrium-free-5.zip`, чтобы кнопка и счётчик работали.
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

## Облик AI (Rive)
`persona.js` играет `assets/rive/ai_persona.riv` в блоке «Live · Rive» перед Custom work: артборд `ai_persona`,
машина `persona`, view model `AiPersona`, enum `stage` (idle | listening | thinking | speaking) и число `level`
**0–100** (в ai_voice то же имя — 0–1). Грузится, когда блок подходит к экрану, рантайм общий с чатом.
По умолчанию сам показывает разговор. «Talk to it» включает микрофон только по нажатию, echoCancellation,
noiseSuppression и autoGainControl выключены; страница меряет громкость в браузере и ничего не отправляет. Микрофон
останавливается повторным нажатием, когда блок уходит с экрана или вкладка скрыта. Сглаживание, рост / спад: listening
40 / 250 мс, speaking 180 / 450 мс; thinking — после 1,1 с тишины. С включённым микрофоном
AI отвечает вслух: после thinking по очереди играют `assets/audio/persona-answer-1…3.mp3` (голос af_heart, открытая
модель Kokoro, Apache 2.0), `level` идёт за громкостью записи; «Sound on / off» выключает звук. Шкала микрофона
подстраивается под устройство (шум комнаты и пик голоса), потому что микрофон телефона без обработки браузера намного тише. `persona-placeholder.png` — кадр idle до загрузки
Rive: меняется файл — переснять кадр. Меняешь работу с микрофоном — обнови раздел 7 в `privacy.html`.

## Фон (точки)
`bg.js` рисует поле точек за главной страницей, как будто на самом листе: оно едет вместе с контентом (холст
закреплён, рисуется только видимый экран). Точки у курсора растут и светлеют, три ближайшие становятся Signal; пятно
чуть отстаёт от курсора, точки гаснут около 0,7 с. На телефоне вместо курсора — палец, пока он касается экрана.
Когда ничего не движется, ничего не работает. Числа для подстройки — в начале файла (сетка 28 px, радиус 160 px)
и в двух строках сглаживания (отставание 0.16, угасание 0.07 / 0.08).

## Файлы для dev.to
`free/like.json` (тёмный набор) и `free/like-light.json` (светлый) — на них ссылаются уроки на dev.to: пути не менять.
