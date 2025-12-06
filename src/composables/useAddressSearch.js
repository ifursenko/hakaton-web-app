import { ref } from 'vue'
import { config } from '../config.js'

/**
 * Composable для поиска адресов через Yandex Geocoder
 */
export function useAddressSearch() {
  const searchQuery = ref('')
  const showDropdown = ref(false)
  const searchResults = ref([])
  const isSearching = ref(false)
  let searchTimeout = null

  /**
   * Поиск адресов через Yandex Geocoder
   */
  const searchAddresses = () => {
    // Очищаем предыдущий таймаут
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }

    const query = searchQuery.value.trim()
    
    if (!query) {
      searchResults.value = []
      showDropdown.value = false
      return
    }

    // Показываем индикатор загрузки
    isSearching.value = true
    showDropdown.value = true

    // Дебаунс для избежания слишком частых запросов
    searchTimeout = setTimeout(() => {
      // Проверяем, что API загружена
      if (!window.ymaps) {
        console.error('Yandex Maps API не загружена')
        isSearching.value = false
        return
      }

      // Используем ymaps.ready для гарантии готовности API
      window.ymaps.ready(() => {
        // Добавляем "Москва" к запросу, если его там нет
        const searchQueryWithCity = query.toLowerCase().includes('москва') 
          ? query 
          : `Москва, ${query}`

        // Используем геокодер с минимальными параметрами
        const geocodePromise = window.ymaps.geocode(searchQueryWithCity, {
          results: 10
        })

        // Обрабатываем результат
        geocodePromise.then(
          (res) => {
            try {
              const results = processGeocodeResults(res)
              searchResults.value = results
              isSearching.value = false
            } catch (e) {
              console.error('Ошибка обработки результатов:', e)
              searchResults.value = []
              isSearching.value = false
            }
          },
          (error) => {
            handleGeocodeError(error, query)
          }
        )
      })
    }, 300) // Задержка 300мс
  }

  /**
   * Обработка результатов геокодирования
   */
  const processGeocodeResults = (res) => {
    const results = []
    
    if (!res || !res.geoObjects) {
      return results
    }
    
    res.geoObjects.each((geoObject) => {
      try {
        if (!geoObject || !geoObject.geometry) return
        
        const coords = geoObject.geometry.getCoordinates()
        if (!coords || !Array.isArray(coords) || coords.length !== 2) return
        
        const name = geoObject.properties.get('name')
        const description = geoObject.properties.get('description') || ''
        const addressText = geoObject.properties.get('text') || ''
        
        // Фильтруем только адреса в Москве
        const addressLower = addressText.toLowerCase()
        if (addressLower.includes('москва') || addressLower.includes('московская')) {
          results.push({
            name: name || addressText,
            address: addressText || description,
            coordinates: coords
          })
        }
      } catch (e) {
        console.warn('Ошибка обработки геообъекта:', e)
      }
    })

    return results
  }

  /**
   * Обработка ошибок геокодирования с fallback на HTTP API
   */
  const handleGeocodeError = (error, query) => {
    console.error('Ошибка геокодирования:', error)
    
    // Если это scriptError, используем HTTP API как fallback
    if (error && (error.message === 'scriptError' || error.message?.includes('scriptError'))) {
      console.warn('Используем HTTP API геокодера как fallback')
      searchAddressesViaHttpApi(query)
    } else {
      searchResults.value = []
      isSearching.value = false
    }
  }

  /**
   * Поиск адресов через HTTP API геокодера (fallback)
   */
  const searchAddressesViaHttpApi = (query) => {
    const searchQueryWithCity = query.toLowerCase().includes('москва') 
      ? query 
      : `Москва, ${query}`
    
    const encodedQuery = encodeURIComponent(searchQueryWithCity)
    const apiKey = config.yandexMapsApiKey
    const url = `https://geocode-maps.yandex.ru/1.x/?apikey=${apiKey}&geocode=${encodedQuery}&results=10&format=json&lang=ru_RU`
    
    fetch(url)
      .then(response => response.json())
      .then(data => {
        const results = []
        if (data.response && data.response.GeoObjectCollection && data.response.GeoObjectCollection.featureMember) {
          data.response.GeoObjectCollection.featureMember.forEach((member) => {
            try {
              const geoObject = member.GeoObject
              const coords = geoObject.Point.pos.split(' ').map(Number).reverse() // [lat, lon]
              const addressText = geoObject.metaDataProperty.GeocoderMetaData.text
              const name = geoObject.name
              const addressLower = addressText.toLowerCase()
              
              if (addressLower.includes('москва') || addressLower.includes('московская')) {
                results.push({
                  name: name || addressText,
                  address: addressText,
                  coordinates: coords
                })
              }
            } catch (e) {
              console.warn('Ошибка обработки результата HTTP API:', e)
            }
          })
        }
        searchResults.value = results
        isSearching.value = false
      })
      .catch((err) => {
        console.error('Ошибка HTTP API геокодера:', err)
        searchResults.value = []
        isSearching.value = false
      })
  }

  /**
   * Обработка blur события для закрытия выпадающего списка
   */
  const handleBlur = () => {
    // Задержка для обработки клика по элементу списка
    setTimeout(() => {
      showDropdown.value = false
    }, 200)
  }

  /**
   * Закрытие выпадающего списка
   */
  const closeDropdown = () => {
    showDropdown.value = false
  }

  /**
   * Очистка поиска
   */
  const clearSearch = () => {
    searchQuery.value = ''
    searchResults.value = []
    showDropdown.value = false
    if (searchTimeout) {
      clearTimeout(searchTimeout)
      searchTimeout = null
    }
  }

  return {
    searchQuery,
    showDropdown,
    searchResults,
    isSearching,
    searchAddresses,
    handleBlur,
    clearSearch,
    closeDropdown
  }
}

