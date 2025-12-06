# Hakaton Web App

Vue 3 приложение с интеграцией Яндекс карт и Tailwind CSS.

## Возможности

- 🗺️ Интеграция с Яндекс.Картами API
- 📍 Добавление и управление метками на карте
- 🎨 Современный UI с Tailwind CSS
- ⚡ Быстрая разработка с Vite

## Установка

1. Установите зависимости:
```bash
npm install
```

2. Получите API ключ Яндекс.Карт:
   - Перейдите на https://developer.tech.yandex.ru/
   - Создайте приложение и получите API ключ

3. Настройте API ключ Яндекс.Карт:
   
   **Вариант 1 (рекомендуется):** Создайте файл `.env` в корне проекта:
   ```
   VITE_YANDEX_MAPS_API_KEY=ваш_api_ключ
   ```
   
   **Вариант 2:** Отредактируйте файл `src/config.js` и замените `YOUR_API_KEY` на ваш ключ.
   
   Получить API ключ можно на https://developer.tech.yandex.ru/

## Запуск

### Режим разработки
```bash
npm run dev
```

### Сборка для продакшена
```bash
npm run build
```

### Просмотр продакшен сборки
```bash
npm run preview
```

## Структура проекта

```
hakaton-web-app/
├── src/
│   ├── components/
│   │   └── YandexMap.vue    # Компонент Яндекс карты
│   ├── App.vue              # Главный компонент
│   ├── main.js             # Точка входа
│   └── style.css           # Глобальные стили
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Использование

### Добавление меток

1. Введите название метки
2. Укажите координаты (широта и долгота)
3. Нажмите "Добавить метку"

### Удаление меток

Нажмите кнопку "Удалить" рядом с нужной меткой в списке.

## Технологии

- Vue 3
- Vite
- Tailwind CSS
- Яндекс.Карты API 2.1

## Деплой на Vercel (бесплатный хостинг)

### Способ 1: Через веб-интерфейс Vercel (рекомендуется)

1. **Подготовьте проект:**
   ```bash
   # Инициализируйте git репозиторий (если еще не сделано)
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Создайте репозиторий на GitHub:**
   - Перейдите на https://github.com
   - Создайте новый репозиторий
   - Загрузите код:
     ```bash
     git remote add origin https://github.com/ваш-username/ваш-репозиторий.git
     git branch -M main
     git push -u origin main
     ```

3. **Деплой на Vercel:**
   - Перейдите на https://vercel.com
   - Войдите через GitHub
   - Нажмите "Add New Project"
   - Импортируйте ваш репозиторий
   - В настройках проекта добавьте переменную окружения:
     - **Name:** `VITE_YANDEX_MAPS_API_KEY`
     - **Value:** ваш API ключ Яндекс.Карт
   - Нажмите "Deploy"
   - Готово! Приложение будет доступно по адресу `https://ваш-проект.vercel.app`

### Способ 2: Через Vercel CLI

1. **Установите Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Войдите в Vercel:**
   ```bash
   vercel login
   ```

3. **Деплой:**
   ```bash
   vercel
   ```
   
   При запросе переменных окружения добавьте:
   - `VITE_YANDEX_MAPS_API_KEY` = ваш API ключ

4. **Для продакшен деплоя:**
   ```bash
   vercel --prod
   ```

### Альтернативные хостинги

- **Netlify:** Аналогично Vercel, поддерживает автоматический деплой из GitHub
- **GitHub Pages:** Требует дополнительной настройки для SPA
- **Render:** Бесплатный хостинг с автоматическим деплоем

