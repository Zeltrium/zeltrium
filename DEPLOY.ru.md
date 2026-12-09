# Публикация

## Локальный просмотр
Анимации грузятся из `assets/lottie/preview.dat`, а браузер блокирует это при открытии через `file://`.
Запусти локальный сервер в папке репозитория и открой http://localhost:8000:

    python3 -m http.server 8000

GoatCounter не считает localhost, поэтому локальные просмотры в статистику не попадают.

## Выкладка
GitHub Pages показывает ветку `main`. Изменения идут через pull request, мержит Роман,
и через минуту-две сайт обновится на https://zeltrium.com.

## Free 5
Обычное скачивание, без почты: `downloads/zeltrium-free-5.zip`. Анимации скопированы без изменений из
`products\pack-1-ui-30\release\zeltrium-ui-micro-interactions-v1.1` (json и lottie, тёмные и светлые,
success, error, copy, checkbox, refresh), плюс свои README.txt и LICENSE.txt.
Ссылка на полный пак в этих двух файлах — https://zeltrium.com/full, чтобы переходы было видно в GoatCounter.
Меняется пак — пересобери zip из папки release и сохрани эту ссылку.

## Аналитика (GoatCounter)
`assets/js/goatcounter-count.js` подключён на всех страницах и шлёт данные в
https://zeltrium.goatcounter.com. Клики считаются по `data-goatcounter-click`:
`download-free-5`, `custom-pill`, `gumroad-nav`, `gumroad-buy`, `custom-brief`, `custom-linkedin`, `about-brief`,
`about-linkedin`, `contact-mail`, `contact-linkedin` и ссылки `behance-*`. Переходы из файлов бесплатного пака
видны как страница `/full/`.
Если меняешь, что собирается, обнови раздел 4 в `privacy.html`.

## Замена анимаций
Замени файл в паке и пересобери `assets/lottie/preview.dat`: перекрашено в цвета бренда,
закодировано XOR-ключом из script.js и base64.
