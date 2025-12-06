# Инструкция по деплою на Vercel

## Быстрый деплой через Vercel CLI

1. **Войдите в Vercel:**
   ```bash
   vercel login
   ```
   Откроется браузер для авторизации через GitHub, Google или Email.

2. **Деплой проекта:**
   ```bash
   vercel
   ```
   
   При первом деплое вам будет предложено:
   - Link to existing project? → **N** (создать новый)
   - What's your project's name? → нажмите Enter (используется имя папки)
   - In which directory is your code located? → нажмите Enter (текущая папка)
   - Want to override the settings? → **N**

3. **Добавьте переменную окружения:**
   После первого деплоя добавьте API ключ Яндекс.Карт:
   ```bash
   vercel env add VITE_YANDEX_MAPS_API_KEY
   ```
   Введите ваш API ключ, выберите окружения (Production, Preview, Development).

4. **Продакшен деплой:**
   ```bash
   vercel --prod
   ```

## Деплой через веб-интерфейс (альтернатива)

1. **Создайте репозиторий на GitHub:**
   ```bash
   # Если еще не создали репозиторий на GitHub
   git remote add origin https://github.com/ваш-username/ваш-репозиторий.git
   git branch -M main
   git push -u origin main
   ```

2. **Деплой на Vercel:**
   - Перейдите на https://vercel.com
   - Войдите через GitHub
   - Нажмите "Add New Project"
   - Импортируйте ваш репозиторий
   - В разделе "Environment Variables" добавьте:
     - **Name:** `VITE_YANDEX_MAPS_API_KEY`
     - **Value:** ваш API ключ Яндекс.Карт
   - Нажмите "Deploy"

## После деплоя

Ваше приложение будет доступно по адресу:
- Production: `https://ваш-проект.vercel.app`
- Preview: `https://ваш-проект-git-ветка.vercel.app`

## Обновление приложения

После каждого коммита в GitHub, Vercel автоматически создаст новый деплой.
Для ручного обновления:
```bash
vercel --prod
```

