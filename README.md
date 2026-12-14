# Open Library

[![Сборка и тесты](https://github.com/s1ick/Open-Library/actions/workflows/build.yml/badge.svg)](https://github.com/s1ick/Open-Library/actions/workflows/build.yml)

Поиск книг по автору на Angular 21 и RxJS. Введите имя, например Ursula Le Guin. После короткой паузы приложение запросит до 30 книг и покажет общее число совпадений. Новый ввод отменяет предыдущий запрос.

Откройте карточку мышью или клавишей Enter. Избранное хранится в браузере. Для поиска и загрузки обложек нужен доступ к Open Library, регистрация и ключ не требуются.

## Запуск

```sh
npm ci
npm start
```

Команда `npm run build` создаёт production-сборку.

## Проверка в Chromium

После сборки выполните команды из корня проекта. Playwright устанавливается отдельно от зависимостей приложения.

```sh
npm install --prefix e2e --no-save playwright@1.56.1
npx --prefix e2e playwright install chromium
node e2e/smoke.cjs
```

Тест открывает собранные файлы в браузере, перехватывает сетевые запросы и проверяет основной сценарий и ширину страницы на мобильном экране. Можно указать установленный Chromium через переменную `CHROMIUM_PATH`.
