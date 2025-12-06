#!/bin/bash

echo "🚀 Быстрый деплой на Vercel"
echo ""
echo "Шаг 1: Вход в Vercel"
vercel login

echo ""
echo "Шаг 2: Деплой проекта"
vercel

echo ""
echo "Шаг 3: Добавление переменной окружения для API ключа"
echo "Выполните: vercel env add VITE_YANDEX_MAPS_API_KEY"
echo "Введите ваш API ключ Яндекс.Карт"

echo ""
echo "Шаг 4: Продакшен деплой"
vercel --prod

echo ""
echo "✅ Готово! Ваше приложение будет доступно по адресу, который покажет Vercel"

