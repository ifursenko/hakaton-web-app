// Конфигурация для генерации ПВЗ
export const PVZ_PROVIDERS = ['Ламода', 'Яндекс', '5post']

export const WORKING_HOURS_OPTIONS = [
  'Пн-Пт: 9:00-21:00, Сб-Вс: 10:00-20:00',
  'Ежедневно: 8:00-22:00',
  'Пн-Вс: 10:00-19:00',
  'Пн-Пт: 10:00-20:00, Сб-Вс: 11:00-18:00'
]

export const STREET_NAMES = [
  'ул. Тверская', 'ул. Арбат', 'пр-т Ленинский', 'ул. Новый Арбат',
  'ул. Садовая', 'ул. Покровка', 'ул. Маросейка', 'ул. Мясницкая',
  'ул. Никольская', 'ул. Ильинка', 'ул. Варварка', 'ул. Большая Дмитровка'
]

export const PVZ_CONFIG = {
  basePrice: 150,
  priceRange: 200,
  minDeliveryDays: 1,
  maxDeliveryDays: 3,
  count: 9,
  offsetRange: 0.05 // ~5.5 км
}

export const COURIER_PRICE = 350

