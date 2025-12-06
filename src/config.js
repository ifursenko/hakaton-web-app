// Конфигурация приложения
export const config = {
  // Замените на ваш API ключ Яндекс.Карт
  // Получить можно на https://developer.tech.yandex.ru/
  yandexMapsApiKey: import.meta.env.VITE_YANDEX_MAPS_API_KEY || 'c1c0dd9b-c582-41ef-8d34-fbb94f4016d',
  defaultCenter: [55.751574, 37.573856], // Москва
  defaultZoom: 10
}

