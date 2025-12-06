<template>
  <div ref="mapContainer" class="w-full h-full"></div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch, defineExpose } from 'vue'
import { config } from '../config.js'

export default {
  name: 'YandexMap',
  props: {
    center: {
      type: Array,
      default: () => [55.751574, 37.573856] // Москва по умолчанию
    },
    zoom: {
      type: Number,
      default: 10
    },
    markers: {
      type: Array,
      default: () => []
    }
  },
  emits: ['marker-click'],
  setup(props, { emit }) {
    const mapContainer = ref(null)
    let map = null
    let markersCollection = []

    const initMap = () => {
      if (!window.ymaps) {
        console.error('Yandex Maps API не загружена')
        return
      }

      window.ymaps.ready(() => {
        map = new window.ymaps.Map(mapContainer.value, {
          center: props.center,
          zoom: props.zoom,
          controls: ['zoomControl', 'fullscreenControl', 'geolocationControl']
        })

        updateMarkers()
        
        // Подстраиваем карту под все метки при инициализации
        if (props.markers.length > 0) {
          setTimeout(() => {
            fitToMarkers()
          }, 200)
        }
      })
    }

    const updateMarkers = () => {
      if (!map || !window.ymaps) return

      // Удаляем старые метки
      markersCollection.forEach(marker => {
        map.geoObjects.remove(marker)
      })
      markersCollection = []

      // Функция для создания кастомной иконки с иконкой доставки (одинаковая для всех)
      const createDeliveryIconLayout = (fillColor) => {
        return window.ymaps.templateLayoutFactory.createClass(
          '<div class="custom-marker delivery-marker" style="cursor: pointer;">' +
          '<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' +
          `<circle cx="16" cy="16" r="14" fill="${fillColor}" stroke="#ffffff" stroke-width="2"/>` +
          '<rect x="10" y="12" width="12" height="8" fill="none" stroke="#ffffff" stroke-width="2" rx="1"/>' +
          '<path d="M10 12 L16 9 L22 12" stroke="#ffffff" stroke-width="2" fill="none"/>' +
          '<line x1="16" y1="12" x2="16" y2="20" stroke="#ffffff" stroke-width="2"/>' +
          '</svg>' +
          '</div>'
        )
      }

      // Добавляем новые метки
      props.markers.forEach(markerData => {
        let markerOptions = {
          balloonContent: markerData.title || '',
          hintContent: markerData.hint || markerData.title || ''
        }

        let iconOptions = {}
        let fillColor = '#000000' // По умолчанию черный

        // Определяем цвет в зависимости от типа метки
        if (markerData.isPvz && markerData.isSelected) {
          // Выбранный ПВЗ - красный
          fillColor = '#FF0000'
        } else if (markerData.isAddress) {
          // Метка адреса - зеленый
          fillColor = '#00AA00'
        } else {
          // Обычные метки и ПВЗ - черный
          fillColor = '#000000'
        }

        // Все метки используют одинаковую иконку доставки с разными цветами
        iconOptions = {
          iconLayout: createDeliveryIconLayout(fillColor),
          iconShape: {
            type: 'Circle',
            coordinates: [0, 0],
            radius: 16
          }
        }
        
        const marker = new window.ymaps.Placemark(
          markerData.coordinates,
          markerOptions,
          iconOptions
        )

        // Добавляем обработчик клика на метку для ПВЗ и обычных меток
        // Адрес из инпута не кликабелен
        if (!markerData.isAddress) {
          marker.events.add('click', () => {
            emit('marker-click', markerData)
          })
        }

        map.geoObjects.add(marker)
        markersCollection.push(marker)
      })
    }

    const loadYandexMaps = () => {
      if (window.ymaps) {
        initMap()
        return
      }

      const script = document.createElement('script')
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${config.yandexMapsApiKey}&lang=ru_RU`
      script.async = true
      script.onload = () => {
        initMap()
      }
      document.head.appendChild(script)
    }

    onMounted(() => {
      loadYandexMaps()
    })

    onUnmounted(() => {
      if (map) {
        map.destroy()
      }
    })

    watch(() => props.markers, () => {
      updateMarkers()
    }, { deep: true })

    watch(() => props.center, (newCenter) => {
      if (map && newCenter) {
        map.setCenter(newCenter, props.zoom, { duration: 300 })
      }
    })

    watch(() => props.zoom, (newZoom) => {
      if (map && newZoom) {
        map.setZoom(newZoom, { duration: 300 })
      }
    })

    // Комбинированный watcher для центра и зума
    watch([() => props.center, () => props.zoom], ([newCenter, newZoom]) => {
      if (map && newCenter && newZoom) {
        map.setCenter(newCenter, newZoom, { duration: 300 })
      }
    })

    // Метод для подстройки карты под все метки
    const fitToMarkers = () => {
      if (!map || !window.ymaps) return
      
      if (props.markers.length > 0) {
        // Используем существующую коллекцию меток на карте
        const bounds = map.geoObjects.getBounds()
        if (bounds) {
          // Отступы для видимости меток
          // Отступы зависят от количества меток
          const paddingSize = props.markers.length >= 5 ? 40 : 50
          // Большой отступ снизу, чтобы метки не скрывались под панелью ПВЗ (примерно 250px для меньшей панели)
          const bottomPadding = 250
          
          map.setBounds(bounds, { 
            checkZoomRange: true, 
            duration: 300,
            padding: [paddingSize, paddingSize, bottomPadding, paddingSize] // отступы в пикселях (top, right, bottom, left)
          })
        }
      } else {
        // Если меток нет, возвращаемся к дефолтному состоянию
        map.setCenter(props.center, props.zoom, { duration: 300 })
      }
    }

    // Метод для подстройки карты под конкретные координаты
    const fitToCoordinates = (coordinates) => {
      if (!map || !window.ymaps || !coordinates || coordinates.length === 0) return
      
      window.ymaps.ready(() => {
        // Создаем временную коллекцию для вычисления границ
        const tempCollection = new window.ymaps.GeoObjectCollection()
        
        coordinates.forEach(coord => {
          const marker = new window.ymaps.Placemark(coord)
          tempCollection.add(marker)
        })
        
        const bounds = tempCollection.getBounds()
        if (bounds) {
          // Отступы для видимости меток
          // Отступы зависят от количества точек - чем больше точек, тем меньше отступы
          const paddingSize = coordinates.length >= 5 ? 40 : 50
          // Большой отступ снизу, чтобы метки не скрывались под панелью ПВЗ (примерно 250px для меньшей панели)
          const bottomPadding = 250
          
          map.setBounds(bounds, { 
            checkZoomRange: true, 
            duration: 300,
            padding: [paddingSize, paddingSize, bottomPadding, paddingSize] // отступы в пикселях (top, right, bottom, left)
          })
        }
      })
    }

    // Метод для установки центра карты с радиусом видимости
    const setCenterWithRadius = (center, radiusDegrees) => {
      if (!map || !window.ymaps || !center || !radiusDegrees) return
      
      window.ymaps.ready(() => {
        // Устанавливаем центр
        map.setCenter(center, undefined, { duration: 300 })
        
        // Вычисляем границы для радиуса
        // Создаем временную коллекцию с точками на границе радиуса
        const tempCollection = new window.ymaps.GeoObjectCollection()
        
        // Добавляем точки по кругу на границе радиуса
        const pointsOnCircle = 8
        for (let i = 0; i < pointsOnCircle; i++) {
          const angle = (i * 2 * Math.PI) / pointsOnCircle
          const lat = center[0] + radiusDegrees * Math.cos(angle)
          const lon = center[1] + radiusDegrees * Math.sin(angle)
          const marker = new window.ymaps.Placemark([lat, lon])
          tempCollection.add(marker)
        }
        
        const bounds = tempCollection.getBounds()
        if (bounds) {
          // Устанавливаем границы с небольшими отступами
          map.setBounds(bounds, { 
            checkZoomRange: true, 
            duration: 300,
            padding: [50, 50, 50, 50]
          })
        } else {
          // Fallback: вычисляем зум вручную
          let zoom = 12
          if (radiusDegrees > 0.1) zoom = 10
          else if (radiusDegrees > 0.05) zoom = 11
          else if (radiusDegrees > 0.02) zoom = 12
          else if (radiusDegrees > 0.01) zoom = 13
          else if (radiusDegrees > 0.005) zoom = 14
          else zoom = 15
          
          map.setZoom(zoom, { duration: 300 })
        }
      })
    }

    // Метод для перемещения карты к координатам с зумом (метка будет в центре)
    const moveToCoordinates = (coordinates, zoom) => {
      if (!map || !window.ymaps || !coordinates) return
      
      window.ymaps.ready(() => {
        const targetZoom = zoom !== undefined ? zoom : props.zoom
        
        // Устанавливаем центр и зум одновременно, чтобы метка была точно в центре
        // setCenter с зумом гарантирует, что координаты будут в центре экрана
        map.setCenter(coordinates, targetZoom, { 
          duration: 300,
          checkZoomRange: true
        })
        
        // Дополнительно убеждаемся, что центр установлен правильно
        // (на случай, если зум изменился и центр сместился)
        setTimeout(() => {
          const currentCenter = map.getCenter()
          if (currentCenter && 
              Math.abs(currentCenter[0] - coordinates[0]) > 0.0001 || 
              Math.abs(currentCenter[1] - coordinates[1]) > 0.0001) {
            map.setCenter(coordinates, undefined, { duration: 100 })
          }
        }, 350)
      })
    }

    // Метод для проверки видимости координат на карте
    const isCoordinateVisible = (coordinates) => {
      if (!map || !window.ymaps || !coordinates) return false
      
      try {
        const bounds = map.getBounds()
        if (!bounds) return false
        
        // Проверяем, находится ли координата в границах видимой области
        return bounds.contains(coordinates)
      } catch (e) {
        console.warn('Ошибка при проверке видимости координат:', e)
        return false
      }
    }

    // Метод для подстройки карты к координатам, если они не видны
    const ensureCoordinateVisible = (coordinates, addressCoordinates = null) => {
      if (!map || !window.ymaps || !coordinates) return
      
      window.ymaps.ready(() => {
        // Проверяем видимость координаты
        if (!isCoordinateVisible(coordinates)) {
          // Если координата не видна, подстраиваем карту
          // Используем координаты адреса (если есть) и ПВЗ для подстройки
          const coordinatesToFit = []
          
          // Добавляем координаты адреса, если они переданы
          if (addressCoordinates && Array.isArray(addressCoordinates) && addressCoordinates.length === 2) {
            coordinatesToFit.push(addressCoordinates)
          }
          
          // Добавляем координаты ПВЗ
          coordinatesToFit.push(coordinates)
          
          // Если есть координаты для подстройки, используем fitToCoordinates
          if (coordinatesToFit.length > 0) {
            const tempCollection = new window.ymaps.GeoObjectCollection()
            coordinatesToFit.forEach(coord => {
              tempCollection.add(new window.ymaps.Placemark(coord))
            })
            
            const bounds = tempCollection.getBounds()
            if (bounds) {
              // Отступы для видимости меток
              const bottomPadding = 250 // Отступ снизу для панели ПВЗ
              map.setBounds(bounds, { 
                checkZoomRange: true, 
                duration: 300,
                padding: [50, 50, bottomPadding, 50]
              })
            } else {
              // Fallback: просто перемещаем центр к координате ПВЗ
              map.setCenter(coordinates, undefined, { duration: 300 })
            }
          } else {
            // Fallback: просто перемещаем центр к координате
            map.setCenter(coordinates, undefined, { duration: 300 })
          }
        }
      })
    }

    // Экспортируем методы для использования из родительского компонента
    defineExpose({
      fitToMarkers,
      fitToCoordinates,
      setCenterWithRadius,
      moveToCoordinates,
      isCoordinateVisible,
      ensureCoordinateVisible,
      map
    })

    return {
      mapContainer
    }
  }
}
</script>

<style scoped>
/* Стили для контейнера карты */
</style>

<style>
/* Стили для кастомных меток */
.custom-marker {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.custom-marker svg {
  display: block;
  width: 100%;
  height: 100%;
}

.delivery-marker:hover svg circle {
  opacity: 0.8;
}
</style>

