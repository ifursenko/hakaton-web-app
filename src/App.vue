<template>
  <div class="relative w-screen h-screen overflow-hidden">

    <!-- Поиск по адресам -->
    <AddressSearch
      @select="handleAddressSelect"
      @clear="handleClear"
      @back="handleBack"
    />

    <!-- Карта на весь экран -->
    <div class="w-full h-full">
      <YandexMap
        ref="mapRef"
        :center="mapCenter"
        :zoom="mapZoom"
        :markers="markers"
        @marker-click="handleMarkerClick"
      />
    </div>

    <!-- Панель с карточками ПВЗ -->
    <PvzPanel
      ref="pvzPanelRef"
      :selected-address="selectedAddress"
      :pvz-list="pvzList"
      :selected-pvz-id="selectedPvzId"
      :selected-delivery-type="selectedDeliveryType"
      :closest-pvz="closestPvz"
      :fastest-pvz="fastestPvz"
      :cheapest-pvz="cheapestPvz"
      :selected-pvz="selectedPvz"
      :special-pvz-list="specialPvzList"
      :regular-pvz-list="regularPvzList"
      :courier-price="courierPrice"
      @close="closePvzPanel"
      @select-pvz="handlePvzSelect"
      @select-courier="handleCourierSelect"
    />
  </div>
</template>

<script>
import { onMounted, ref } from 'vue'
import YandexMap from './components/YandexMap.vue'
import AddressSearch from './components/AddressSearch.vue'
import PvzPanel from './components/PvzPanel.vue'
import { usePvzManagement } from './composables/usePvzManagement.js'
import { useMapControl } from './composables/useMapControl.js'
import { useDeliverySelection } from './composables/useDeliverySelection.js'

export default {
  name: 'App',
  components: {
    YandexMap,
    AddressSearch,
    PvzPanel
  },
  setup() {
    // Инициализация composables
    const pvzManagement = usePvzManagement()
    const mapControl = useMapControl()
    const deliverySelection = useDeliverySelection()
    
    // Ref для панели ПВЗ
    const pvzPanelRef = ref(null)

    /**
     * Обработка выбора адреса
     */
    const handleAddressSelect = (address) => {
      // Сохраняем текущий выбранный ПВЗ перед сбросом
      const currentPvzId = pvzManagement.selectedPvzId.value
      
      // Сбрасываем выбор ПВЗ и тип доставки
      pvzManagement.resetPvzSelection()
      deliverySelection.selectedDeliveryType.value = null
      
      // Сбрасываем выделение ПВЗ на карте, если был выбран
      if (currentPvzId) {
        mapControl.updatePvzMarker(currentPvzId, false)
      }
      
      // Устанавливаем выбранный адрес
      deliverySelection.setSelectedAddress(address)
      
      // Генерируем список ПВЗ вокруг выбранной точки
      const pvzList = pvzManagement.generatePvzList(address.coordinates)
      pvzManagement.pvzList.value = pvzList
      
      // Создаем маркеры для адреса и ПВЗ
      const allMarkers = mapControl.createMarkersForAddress(address, pvzList)
      mapControl.updateMarkers(allMarkers)
      
      // Устанавливаем центр карты на выбранный адрес
      mapControl.setMapView(address.coordinates)
      
      // Подстраиваем карту так, чтобы было видно минимум 3 метки (адрес + минимум 2 ПВЗ)
      // Берем координаты адреса и 2 ближайших ПВЗ (список уже отсортирован по расстоянию)
      const minPvzToShow = 2
      const pvzToShow = pvzList.slice(0, minPvzToShow)
      const coordinatesToShow = [
        address.coordinates,
        ...pvzToShow.map(pvz => pvz.coordinates)
      ]
      
      // Если есть хотя бы 2 ПВЗ, подстраиваем карту под них и адрес
      if (coordinatesToShow.length >= 3) {
        mapControl.fitToCoordinates(coordinatesToShow)
      } else {
        // Если ПВЗ меньше 2, все равно показываем что есть
        mapControl.fitToCoordinates(coordinatesToShow)
      }
      
      // Сохраняем исходную позицию карты после подстройки (для возврата при повторном клике на ПВЗ)
      setTimeout(() => {
        mapControl.saveInitialMapState()
      }, 500) // Даем время карте завершить анимацию подстройки
    }

    /**
     * Обработка клика по маркеру на карте
     */
    const handleMarkerClick = (markerData) => {
      const result = mapControl.handleMarkerClick(markerData)
      
      if (result.type === 'pvz') {
        // Если кликнули на ПВЗ, выбираем его
        const pvz = pvzManagement.pvzList.value.find(p => p.id === result.pvzId)
        if (pvz) {
          handlePvzSelect(pvz)
          // Скроллим к карточке ПВЗ в списке
          scrollToPvzCard(result.pvzId)
        }
      } else if (result.type === 'marker') {
        // Если кликнули на обычную метку, генерируем ПВЗ для этой метки
        const currentPvzId = pvzManagement.selectedPvzId.value
        
        // Сбрасываем выбор ПВЗ и тип доставки
        pvzManagement.resetPvzSelection()
        deliverySelection.selectedDeliveryType.value = null
        
        // Сбрасываем выделение ПВЗ на карте, если был выбран
        if (currentPvzId) {
          mapControl.updatePvzMarker(currentPvzId, false)
        }
        
        // Создаем адрес на основе метки
        const address = {
          name: result.title,
          address: result.address,
          coordinates: result.coordinates
        }
        
        // Устанавливаем выбранный адрес
        deliverySelection.setSelectedAddress(address)
        
        // Генерируем список ПВЗ вокруг выбранной метки
        const pvzList = pvzManagement.generatePvzList(result.coordinates)
        pvzManagement.pvzList.value = pvzList
        
        // Создаем маркеры для адреса и ПВЗ
        const allMarkers = mapControl.createMarkersForAddress(address, pvzList)
        mapControl.updateMarkers(allMarkers)
        
        // Устанавливаем центр карты точно на выбранную метку с умеренным приближением
        mapControl.setMapView(result.coordinates, 13)
        
        // Сохраняем исходную позицию карты после подстройки (для возврата при повторном клике на ПВЗ)
        setTimeout(() => {
          mapControl.saveInitialMapState()
        }, 500) // Даем время карте завершить анимацию подстройки
      }
    }

    /**
     * Обработка выбора ПВЗ (toggle)
     */
    const handlePvzSelect = (pvz) => {
      // Сохраняем текущий выбранный ПВЗ перед toggle
      const currentPvzId = pvzManagement.selectedPvzId.value
      const isCurrentlySelected = currentPvzId === pvz.id
      
      // Toggle выбор ПВЗ
      pvzManagement.selectPvz(pvz)
      
      if (isCurrentlySelected) {
        // Отменяем выбор - сбрасываем выделение и тип доставки
        mapControl.updatePvzMarker(pvz.id, false)
        deliverySelection.selectedDeliveryType.value = null
        
        // Возвращаем камеру к исходной позиции
        mapControl.restoreMapState()
      } else {
        // Выбираем новый ПВЗ
        deliverySelection.selectPvzDelivery()
        
        // Сбрасываем выделение старого ПВЗ, если он был выбран
        if (currentPvzId && currentPvzId !== pvz.id) {
          mapControl.updatePvzMarker(currentPvzId, false)
        }
        
        // Выделяем новый ПВЗ
        mapControl.updatePvzMarker(pvz.id, true)
        
        // Перемещаем камеру к выбранному ПВЗ
        if (pvz.coordinates) {
          mapControl.moveToPvz(pvz.coordinates)
        }
      }
    }

    /**
     * Обработка выбора курьерской доставки (toggle)
     */
    const handleCourierSelect = () => {
      const isCurrentlySelected = deliverySelection.selectedDeliveryType.value === 'courier'
      
      if (isCurrentlySelected) {
        // Отменяем выбор курьера
        deliverySelection.selectCourier()
      } else {
        // Выбираем курьера - сбрасываем выделение ПВЗ на карте
        const currentPvzId = pvzManagement.selectedPvzId.value
        if (currentPvzId) {
          mapControl.updatePvzMarker(currentPvzId, false)
        }
        deliverySelection.selectCourier()
        pvzManagement.resetPvzSelection()
      }
    }

    /**
     * Закрытие панели ПВЗ
     */
    const closePvzPanel = () => {
      // Сбрасываем выделение ПВЗ на карте перед очисткой
      const currentPvzId = pvzManagement.selectedPvzId.value
      if (currentPvzId) {
        mapControl.updatePvzMarker(currentPvzId, false)
      }
      deliverySelection.resetDeliverySelection()
      pvzManagement.clearPvzList()
      // Возвращаем карту к дефолтному состоянию
      mapControl.resetMap()
    }

    /**
     * Скролл к карточке ПВЗ в списке
     */
    const scrollToPvzCard = (pvzId) => {
      if (!pvzPanelRef.value) return
      
      // Используем nextTick для гарантии, что DOM обновлен
      setTimeout(() => {
        if (pvzPanelRef.value && pvzPanelRef.value.scrollToPvz) {
          pvzPanelRef.value.scrollToPvz(pvzId)
        }
      }, 100)
    }

    /**
     * Обработка очистки поиска
     */
    const handleClear = () => {
      // Сбрасываем выделение ПВЗ на карте перед очисткой
      const currentPvzId = pvzManagement.selectedPvzId.value
      if (currentPvzId) {
        mapControl.updatePvzMarker(currentPvzId, false)
      }
      
      // Очищаем выбранный адрес и ПВЗ
      deliverySelection.resetDeliverySelection()
      pvzManagement.clearPvzList()
      
      // Возвращаем карту к дефолтному состоянию
      mapControl.resetMap()
    }

    /**
     * Обработка кнопки назад
     */
    const handleBack = () => {
      handleClear()
    }

    onMounted(() => {
      // Инициализация при монтировании компонента
    })

    return {
      // Map control
      mapRef: mapControl.mapRef,
      mapCenter: mapControl.mapCenter,
      mapZoom: mapControl.mapZoom,
      markers: mapControl.markers,
      
      // Delivery selection
      selectedAddress: deliverySelection.selectedAddress,
      selectedDeliveryType: deliverySelection.selectedDeliveryType,
      courierPrice: deliverySelection.courierPrice,
      
      // Pvz management
      pvzList: pvzManagement.pvzList,
      selectedPvzId: pvzManagement.selectedPvzId,
      closestPvz: pvzManagement.closestPvz,
      fastestPvz: pvzManagement.fastestPvz,
      cheapestPvz: pvzManagement.cheapestPvz,
      selectedPvz: pvzManagement.selectedPvz,
      specialPvzList: pvzManagement.specialPvzList,
      regularPvzList: pvzManagement.regularPvzList,
      
      // Refs
      pvzPanelRef,
      
      // Handlers
      handleAddressSelect,
      handleMarkerClick,
      handlePvzSelect,
      handleCourierSelect,
      closePvzPanel,
      handleClear,
      handleBack
    }
  }
}
</script>
