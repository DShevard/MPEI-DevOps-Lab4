# Лабораторная работа №4 — DevOps

## Тема №18. Словарь с примерами употребления

Фронтенд испанско-русского словаря. Приложение позволяет искать, добавлять, редактировать и удалять слова с переводами и примерами употребления.

Фронтенд написан на HTML, CSS и JavaScript. Для сборки используется Vite, для тестирования — Vitest, для проверки кода — ESLint.

## Запуск

Docker-образ бэкенда:

`ghcr.io/dshevard/mpei-devops-coursework:latest`

Запуск бэкенда:

    docker run -d --name dictionary-backend \
      -p 127.0.0.1:8000:8000 \
      -v dictionary_data:/data \
      ghcr.io/dshevard/mpei-devops-coursework:latest

Фронтенд доступен по адресу:

https://dshevard.github.io/MPEI-DevOps-Lab4/

Для работы с приложением необходимо указать адрес сервера `http://localhost:8000` и нажать «Подключиться». Адрес сохраняется в localStorage браузера.

## Локальный запуск

    npm ci
    npm run dev

Приложение будет доступно по адресу http://localhost:5173

## Проверка и сборка

Проверка кода:

    npm run lint

Запуск тестов:

    npm run test

Сборка приложения:

    npm run build

Результат сборки сохраняется в директории `dist/`.

## CI/CD

При Pull Request и push в main автоматически выполняются проверка кода, тестирование и сборка приложения.

При успешном прохождении проверок после push в main собранный фронтенд публикуется на GitHub Pages.

## Бэкенд

Репозиторий: https://github.com/DShevard/MPEI-DevOps-Coursework

Документация API: https://dshevard.github.io/MPEI-DevOps-Coursework/