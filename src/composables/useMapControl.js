import { ref } from 'vue'
import { config } from '../config.js'
import { hardcodedMarkers } from '../constants/markers.js'
import { calculateZoomFromMaxDistance, calculateDistance } from '../utils/mapUtils.js'

/**
 * Composable для управления картой
 */
export function useMapControl() {
  const mapRef = ref(null)
  const defaultCenter = config.defaultCenter || [55.751574, 37.573856]
  const defaultZoom = config.defaultZoom || 11
  
  const mapCenter = ref(defaultCenter)
  const mapZoom = ref(defaultZoom)
  const markers = ref([...hardcodedMarkers])
  
  // Храним связи: какой адрес связан с какой меткой
  const addressToMarkerMap = ref(new Map())
  // Храним связи: какой ПВЗ связан с какой меткой
  const pvzToMarkerMap = ref(new Map())
  
  // Сохраняем исходную позицию карты (для возврата при повторном клике на ПВЗ)
  const savedMapState = ref(null)
  // Сохраняем исходную позицию после подстройки под адрес и ПВЗ
  const initialMapState = ref(null)

  /**
   * Создание маркеров для выбранного адреса и ПВЗ
   * При выборе адреса создается новая метка, а не используется существующая
   */
  const createMarkersForAddress = (address, pvzList) => {
    // Создаем новую метку для выбранного адреса (не используем существующую)
    const addressMarker = {
      coordinates: address.coordinates,
      title: address.name || address.address,
      hint: address.address || address.name,
      address: address.address || address.name,
      isSelected: false,
      isAddress: true,
      isPvz: false,
      preset: 'islands#greenDotIcon'
    }
    
    // Сохраняем связь адреса с меткой
    addressToMarkerMap.value.set(address.coordinates.join(','), addressMarker)
    
    // Создаем новые метки для каждого ПВЗ (не используем существующие)
    const pvzMarkers = pvzList.map(pvz => {
      const pvzMarker = {
        coordinates: pvz.coordinates,
        title: `${pvz.name} - ${pvz.address}`,
        hint: `${pvz.name}\n${pvz.address}\n${pvz.workingHours}\n${pvz.deliveryPrice} ₽`,
        address: pvz.address,
        isPvz: true,
        isAddress: false,
        isSelected: false,
        pvzId: pvz.id,
        preset: 'islands#blackDotIcon' // Не используется, так как используем кастомную иконку
      }
      
      // Сохраняем связь ПВЗ с меткой
      pvzToMarkerMap.value.set(pvz.id, pvzMarker)
      
      return pvzMarker
    })
    
    // Возвращаем только новые метки: адрес + ПВЗ
    // Существующие метки (hardcodedMarkers) не показываются при выборе адреса
    return [addressMarker, ...pvzMarkers]
  }

  /**
   * Обновление маркеров на карте
   */
  const updateMarkers = (newMarkers) => {
    markers.value = newMarkers
  }

  /**
   * Обновление маркера ПВЗ при выборе
   */
  const updatePvzMarker = (pvzId, isSelected) => {
    const pvzMarker = pvzToMarkerMap.value.get(pvzId)
    if (!pvzMarker) return
    
    markers.value = markers.value.map(marker => {
      // Проверяем, является ли это меткой выбранного ПВЗ (с учетом погрешности)
      if (Math.abs(marker.coordinates[0] - pvzMarker.coordinates[0]) < 0.0001 && 
          Math.abs(marker.coordinates[1] - pvzMarker.coordinates[1]) < 0.0001 &&
          marker.isPvz && marker.pvzId === pvzId) {
        return {
          ...marker,
          isSelected: isSelected
          // preset не используется, так как используем кастомные иконки
        }
      } else if (marker.isPvz && marker.pvzId !== pvzId) {
        // Сбрасываем выделение других ПВЗ
        return {
          ...marker,
          isSelected: false
        }
      }
      return marker
    })
  }

  /**
   * Установка центра и зума карты с перемещением к метке (метка будет в центре)
   */
  const setMapView = (center, zoom) => {
    if (!center) return
    
    // Явно перемещаем карту к координатам, если карта уже инициализирована
    // Это гарантирует, что метка будет точно в центре
    if (mapRef.value && mapRef.value.moveToCoordinates) {
      mapRef.value.moveToCoordinates(center, zoom)
      // Обновляем значения для синхронизации
      mapCenter.value = center
      if (zoom !== undefined) {
        mapZoom.value = zoom
      }
    } else {
      // Fallback: обновляем через props (watchers сработают автоматически)
      mapCenter.value = center
      if (zoom !== undefined) {
        mapZoom.value = zoom
      }
    }
  }

  /**
   * Подстройка карты под координаты
   */
  const fitToCoordinates = (coordinates, minZoom = null) => {
    if (window.ymaps && mapRef.value) {
      window.ymaps.ready(() => {
        setTimeout(() => {
          if (mapRef.value && mapRef.value.fitToCoordinates) {
            mapRef.value.fitToCoordinates(coordinates)
            // Если указан минимальный зум, устанавливаем его после подстройки
            if (minZoom !== null) {
              setTimeout(() => {
                const currentZoom = mapZoom.value
                if (currentZoom < minZoom) {
                  mapZoom.value = minZoom
                }
              }, 100)
            }
          } else {
            // Fallback: вычисляем зум вручную
            const maxDistance = calculateMaxDistance(coordinates, coordinates[0])
            const zoom = Math.max(
              calculateZoomFromMaxDistance(maxDistance),
              minZoom !== null ? minZoom : 0
            )
            mapZoom.value = zoom
          }
        }, 200)
      })
    } else {
      // Fallback: вычисляем зум вручную
      const maxDistance = calculateMaxDistance(coordinates, coordinates[0])
      const zoom = Math.max(
        calculateZoomFromMaxDistance(maxDistance),
        minZoom !== null ? minZoom : 0
      )
      mapZoom.value = zoom
    }
  }

  /**
   * Вычисление максимального расстояния от центра
   */
  const calculateMaxDistance = (coordinates, center) => {
    let maxDistance = 0
    coordinates.forEach(coord => {
      const distance = calculateDistance(coord, center)
      maxDistance = Math.max(maxDistance, distance)
    })
    return maxDistance
  }

  /**
   * Сброс карты к дефолтному состоянию
   * При удалении все метки адреса и ПВЗ стираются, остаются только базовые метки
   */
  const resetMap = () => {
    mapCenter.value = defaultCenter
    mapZoom.value = defaultZoom
    // Возвращаем только базовые метки (hardcodedMarkers), все созданные метки удаляются
    markers.value = hardcodedMarkers.map(m => ({
      ...m,
      isSelected: false,
      isPvz: false,
      isAddress: false,
      preset: 'islands#blueDotIcon'
    }))
    // Очищаем связи
    addressToMarkerMap.value.clear()
    pvzToMarkerMap.value.clear()
    // Очищаем сохраненное состояние карты
    savedMapState.value = null
    initialMapState.value = null
  }

  /**
   * Обработка клика по маркеру
   */
  const handleMarkerClick = (markerData) => {
    // Если кликнули на ПВЗ, возвращаем его ID
    if (markerData.isPvz && markerData.pvzId) {
      return { type: 'pvz', pvzId: markerData.pvzId }
    }
    
    // Для обычных меток возвращаем информацию о метке для генерации ПВЗ
    return { 
      type: 'marker', 
      marker: markerData,
      coordinates: markerData.coordinates,
      address: markerData.address || markerData.hint || markerData.title,
      title: markerData.title || markerData.hint
    }
  }

  /**
   * Подстройка карты к координатам ПВЗ, если они не видны
   */
  const ensurePvzVisible = (pvzCoordinates, addressCoordinates = null) => {
    if (!pvzCoordinates || !mapRef.value) return
    
    // Используем метод из компонента карты
    if (mapRef.value.ensureCoordinateVisible) {
      // Передаем координаты ПВЗ и адреса (если есть) для подстройки
      mapRef.value.ensureCoordinateVisible(pvzCoordinates, addressCoordinates)
    }
  }

  /**
   * Сохранение текущей позиции карты
   */
  const saveMapState = () => {
    savedMapState.value = {
      center: [...mapCenter.value],
      zoom: mapZoom.value
    }
  }

  /**
   * Сохранение исходной позиции карты (после подстройки под адрес и ПВЗ)
   */
  const saveInitialMapState = () => {
    initialMapState.value = {
      center: [...mapCenter.value],
      zoom: mapZoom.value
    }
    // Также обновляем savedMapState, чтобы при первом выборе ПВЗ можно было вернуться
    savedMapState.value = {
      center: [...mapCenter.value],
      zoom: mapZoom.value
    }
  }

  /**
   * Восстановление сохраненной позиции карты
   * Приоритет: сначала пытаемся восстановить initialMapState (исходная позиция после подстройки),
   * если его нет - используем savedMapState (позиция перед выбором ПВЗ)
   */
  const restoreMapState = () => {
    // Приоритет: сначала исходная позиция после подстройки под адрес
    const stateToRestore = initialMapState.value || savedMapState.value
    if (!stateToRestore) return
    
    setMapView(stateToRestore.center, stateToRestore.zoom)
  }

  /**
   * Перемещение камеры к ПВЗ
   */
  const moveToPvz = (pvzCoordinates) => {
    if (!pvzCoordinates || !mapRef.value) return
    
    // Всегда сохраняем текущую позицию перед перемещением к ПВЗ
    // Это позволяет вернуться к этой позиции при повторном клике
    saveMapState()
    
    // Перемещаем камеру к ПВЗ с зумом 15 для детального просмотра
    setMapView(pvzCoordinates, 15)
  }

  return {
    mapRef,
    mapCenter,
    mapZoom,
    markers,
    createMarkersForAddress,
    updateMarkers,
    updatePvzMarker,
    setMapView,
    fitToCoordinates,
    resetMap,
    handleMarkerClick,
    ensurePvzVisible,
    saveMapState,
    saveInitialMapState,
    restoreMapState,
    moveToPvz
  }
}

