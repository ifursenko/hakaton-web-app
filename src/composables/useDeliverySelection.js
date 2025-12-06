import { ref } from 'vue'
import { COURIER_PRICE } from '../constants/pvzConfig.js'

/**
 * Composable для управления выбором доставки
 */
export function useDeliverySelection() {
  const selectedDeliveryType = ref(null) // 'pvz' or 'courier'
  const selectedAddress = ref(null)
  const courierPrice = ref(COURIER_PRICE)

  /**
   * Выбор доставки курьером (toggle - можно выбрать и отменить)
   */
  const selectCourier = () => {
    // Если уже выбран курьер, отменяем выбор
    if (selectedDeliveryType.value === 'courier') {
      selectedDeliveryType.value = null
    } else {
      selectedDeliveryType.value = 'courier'
    }
  }

  /**
   * Выбор доставки в ПВЗ
   */
  const selectPvzDelivery = () => {
    selectedDeliveryType.value = 'pvz'
  }

  /**
   * Установка выбранного адреса
   */
  const setSelectedAddress = (address) => {
    selectedAddress.value = address
  }

  /**
   * Сброс выбора доставки
   */
  const resetDeliverySelection = () => {
    selectedDeliveryType.value = null
    selectedAddress.value = null
  }

  return {
    selectedDeliveryType,
    selectedAddress,
    courierPrice,
    selectCourier,
    selectPvzDelivery,
    resetDeliverySelection,
    setSelectedAddress
  }
}

