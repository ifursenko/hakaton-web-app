// Утилиты для работы с картой

/**
 * Вычисляет расстояние между двумя точками в градусах
 */
export function calculateDistance(coord1, coord2) {
  return Math.sqrt(
    Math.pow(coord1[0] - coord2[0], 2) +
    Math.pow(coord1[1] - coord2[1], 2)
  )
}

/**
 * Вычисляет оптимальный зум на основе радиуса
 */
export function calculateZoomFromRadius(radiusDegrees) {
  if (radiusDegrees > 0.1) return 10
  if (radiusDegrees > 0.05) return 11
  if (radiusDegrees > 0.02) return 12
  if (radiusDegrees > 0.01) return 13
  if (radiusDegrees > 0.005) return 14
  return 15
}

/**
 * Вычисляет оптимальный зум на основе максимального расстояния
 */
export function calculateZoomFromMaxDistance(maxDistance) {
  return calculateZoomFromRadius(maxDistance)
}

