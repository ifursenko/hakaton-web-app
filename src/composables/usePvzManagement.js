import { ref, computed } from 'vue'
import { PVZ_PROVIDERS, WORKING_HOURS_OPTIONS, STREET_NAMES, PVZ_CONFIG } from '../constants/pvzConfig.js'
import { hardcodedMarkers } from '../constants/markers.js'
import { calculateDistance } from '../utils/mapUtils.js'

/**
 * Composable для управления ПВЗ
 */
export function usePvzManagement() {
  const pvzList = ref([])
  const selectedPvzId = ref(null)
  const centerCoords = ref(null)

  /**
   * Генерация списка ПВЗ на основе существующих меток
   */
  const generatePvzList = (centerCoordsParam) => {
    const pvzList = []
    const { basePrice, priceRange, minDeliveryDays, maxDeliveryDays, count } = PVZ_CONFIG
    
    // Сохраняем координаты центра для последующих вычислений
    centerCoords.value = centerCoordsParam
    
    // Находим ближайшие существующие метки к выбранному адресу
    const markersWithDistance = hardcodedMarkers.map(marker => ({
      marker,
      distance: calculateDistance(centerCoordsParam, marker.coordinates)
    }))
    
    // Сортируем по расстоянию и берем ближайшие
    markersWithDistance.sort((a, b) => a.distance - b.distance)
    
    // Используем ближайшие метки как точки для ПВЗ (исключая саму метку адреса)
    const availableMarkers = markersWithDistance.slice(1, count + 1) // Пропускаем первую (самую близкую - это адрес)
    
    // Если не хватает меток, используем все доступные
    const markersToUse = availableMarkers.length >= count 
      ? availableMarkers.slice(0, count)
      : availableMarkers
    
    // Создаем ПВЗ на основе существующих меток
    markersToUse.forEach((markerData, i) => {
      const provider = PVZ_PROVIDERS[i % PVZ_PROVIDERS.length]
      const price = basePrice + Math.floor(Math.random() * priceRange)
      const deliveryDays = Math.floor(Math.random() * (maxDeliveryDays - minDeliveryDays + 1)) + minDeliveryDays
      
      // Используем адрес из метки, если он есть, иначе генерируем
      const streetName = STREET_NAMES[Math.floor(Math.random() * STREET_NAMES.length)]
      const buildingNumber = Math.floor(Math.random() * 100) + 1
      const address = markerData.marker.address || `${streetName}, д. ${buildingNumber}`
      
      pvzList.push({
        id: `pvz-${i}`,
        name: provider,
        address: address,
        coordinates: markerData.marker.coordinates, // Используем координаты существующей метки
        workingHours: WORKING_HOURS_OPTIONS[Math.floor(Math.random() * WORKING_HOURS_OPTIONS.length)],
        deliveryPrice: price,
        deliveryDays: deliveryDays,
        markerTitle: markerData.marker.title // Сохраняем название метки
      })
    })
    
    // Сортируем по расстоянию от центра
    pvzList.sort((a, b) => {
      const distA = calculateDistance(a.coordinates, centerCoordsParam)
      const distB = calculateDistance(b.coordinates, centerCoordsParam)
      return distA - distB
    })
    
    return pvzList
  }

  /**
   * Computed свойства для ПВЗ
   */
  const closestPvz = computed(() => {
    if (!pvzList.value || pvzList.value.length === 0 || !centerCoords.value) return null
    // Первый элемент в списке - самый близкий, так как список отсортирован по расстоянию
    return pvzList.value[0]
  })

  const fastestPvz = computed(() => {
    if (!pvzList.value || pvzList.value.length === 0) return null
    return pvzList.value.reduce((fastest, current) => {
      return current.deliveryDays < fastest.deliveryDays ? current : fastest
    })
  })

  const cheapestPvz = computed(() => {
    if (!pvzList.value || pvzList.value.length === 0) return null
    return pvzList.value.reduce((cheapest, current) => {
      return current.deliveryPrice < cheapest.deliveryPrice ? current : cheapest
    })
  })

  const selectedPvz = computed(() => {
    if (!selectedPvzId.value || !pvzList.value || pvzList.value.length === 0) return null
    return pvzList.value.find(pvz => pvz.id === selectedPvzId.value) || null
  })

  /**
   * Computed для специальных ПВЗ с их бейджами
   * Возвращает массив объектов { pvz, badges: [...] }
   */
  const specialPvzList = computed(() => {
    if (!pvzList.value || pvzList.value.length === 0) return []
    
    const specialPvzMap = new Map()
    
    // Добавляем ближайший ПВЗ
    if (closestPvz.value) {
      const badges = [{ text: 'Ближе к вам', color: 'bg-blue-100 text-blue-800' }]
      specialPvzMap.set(closestPvz.value.id, { pvz: closestPvz.value, badges })
    }
    
    // Добавляем самый быстрый ПВЗ
    if (fastestPvz.value) {
      const existing = specialPvzMap.get(fastestPvz.value.id)
      if (existing) {
        // Если ПВЗ уже есть, добавляем бейдж
        existing.badges.push({ text: 'Самая быстрая', color: 'bg-green-100 text-green-800' })
      } else {
        // Если ПВЗ еще нет, создаем новую запись
        specialPvzMap.set(fastestPvz.value.id, {
          pvz: fastestPvz.value,
          badges: [{ text: 'Самая быстрая', color: 'bg-green-100 text-green-800' }]
        })
      }
    }
    
    // Добавляем самый дешевый ПВЗ
    if (cheapestPvz.value) {
      const existing = specialPvzMap.get(cheapestPvz.value.id)
      if (existing) {
        // Если ПВЗ уже есть, добавляем бейдж
        existing.badges.push({ text: 'Самая выгодная', color: 'bg-orange-500 text-white' })
      } else {
        // Если ПВЗ еще нет, создаем новую запись
        specialPvzMap.set(cheapestPvz.value.id, {
          pvz: cheapestPvz.value,
          badges: [{ text: 'Самая выгодная', color: 'bg-orange-500 text-white' }]
        })
      }
    }
    
    return Array.from(specialPvzMap.values())
  })

  const regularPvzList = computed(() => {
    if (!pvzList.value || pvzList.value.length === 0) return []
    
    // Получаем ID всех специальных ПВЗ
    const specialIds = new Set()
    specialPvzList.value.forEach(item => {
      specialIds.add(item.pvz.id)
    })
    
    return pvzList.value.filter(pvz => !specialIds.has(pvz.id))
  })

  /**
   * Выбор ПВЗ (toggle - можно выбрать и отменить)
   */
  const selectPvz = (pvz) => {
    if (!pvz) return
    // Если уже выбран этот ПВЗ, отменяем выбор
    if (selectedPvzId.value === pvz.id) {
      selectedPvzId.value = null
    } else {
      selectedPvzId.value = pvz.id
    }
  }

  /**
   * Сброс выбора ПВЗ
   */
  const resetPvzSelection = () => {
    selectedPvzId.value = null
  }

  /**
   * Очистка списка ПВЗ
   */
  const clearPvzList = () => {
    pvzList.value = []
    selectedPvzId.value = null
    centerCoords.value = null
  }

  return {
    pvzList,
    selectedPvzId,
    closestPvz,
    fastestPvz,
    cheapestPvz,
    selectedPvz,
    specialPvzList,
    regularPvzList,
    generatePvzList,
    selectPvz,
    resetPvzSelection,
    clearPvzList
  }
}

