<template>
  <Transition name="drawer">
    <div
      v-if="selectedAddress && pvzList.length > 0"
      class="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-lamoda-gray-200 shadow-2xl flex flex-col drawer-container"
      :class="{ 'drawer-expanded': isExpanded }"
      @click="handleDrawerClick"
    >
      <!-- Handle для перетаскивания и индикатор -->
      <div class="flex-shrink-0 px-4 pt-3 pb-2 cursor-pointer select-none" @click.stop="toggleDrawer">
        <div class="flex items-center justify-center">
          <div class="w-12 h-1 bg-lamoda-gray-300 rounded-full"></div>
        </div>
      </div>

      <!-- Список карточек -->
      <div 
        ref="scrollContainer" 
        class="flex-1 overflow-y-auto px-4 sm:px-6 py-3 sm:py-4 drawer-content"
        :class="{ 'drawer-content-expanded': isExpanded }"
        @click.stop
      >
        <div class="space-y-2 sm:space-y-3">
          <!-- Специальные карточки (ближайшая, быстрая, дешевая, курьер) -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
            <!-- Специальные ПВЗ с бейджами -->
            <PvzCard
              v-for="specialPvz in specialPvzList"
              :key="specialPvz.pvz.id"
              :pvz="specialPvz.pvz"
              :badges="specialPvz.badges"
              @select="$emit('select-pvz', $event)"
              :is-selected="selectedPvzId === specialPvz.pvz.id"
            />
            
            <!-- Доставка курьером -->
            <CourierCard
              :address="selectedAddress?.address"
              :price="courierPrice"
              :is-selected="selectedDeliveryType === 'courier'"
              @select="$emit('select-courier')"
            />
          </div>

          <!-- Остальные карточки ПВЗ -->
          <div class="space-y-2 sm:space-y-3">
            <PvzCard
              v-for="pvz in regularPvzList"
              :key="pvz.id"
              :pvz="pvz"
              @select="$emit('select-pvz', $event)"
              :is-selected="selectedPvzId === pvz.id"
            />
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script>
import { ref, nextTick, defineExpose } from 'vue'
import PvzCard from './PvzCard.vue'
import CourierCard from './CourierCard.vue'

export default {
  name: 'PvzPanel',
  components: {
    PvzCard,
    CourierCard
  },
  setup() {
    const scrollContainer = ref(null)
    const isExpanded = ref(false)
    
    /**
     * Переключение состояния шторки
     */
    const toggleDrawer = () => {
      isExpanded.value = !isExpanded.value
    }
    
    /**
     * Обработка клика на шторку (раскрытие при клике на свернутую шторку)
     */
    const handleDrawerClick = () => {
      if (!isExpanded.value) {
        isExpanded.value = true
      }
    }
    
    /**
     * Скролл к карточке ПВЗ по ID
     */
    const scrollToPvz = (pvzId) => {
      if (!scrollContainer.value) return
      
      // Раскрываем шторку, если она свернута
      if (!isExpanded.value) {
        isExpanded.value = true
      }
      
      nextTick(() => {
        // Ищем карточку по ID в DOM
        const cardElement = scrollContainer.value.querySelector(`[data-pvz-id="${pvzId}"]`)
        
        if (cardElement) {
          // Проверяем, видна ли карточка
          const containerRect = scrollContainer.value.getBoundingClientRect()
          const cardRect = cardElement.getBoundingClientRect()
          
          const isVisible = (
            cardRect.top >= containerRect.top &&
            cardRect.bottom <= containerRect.bottom
          )
          
          // Если карточка не видна, скроллим к ней
          if (!isVisible) {
            cardElement.scrollIntoView({
              behavior: 'smooth',
              block: 'nearest'
            })
          }
        }
      })
    }
    
    defineExpose({
      scrollToPvz
    })
    
    return {
      scrollContainer,
      isExpanded,
      toggleDrawer,
      handleDrawerClick
    }
  },
  props: {
    selectedAddress: {
      type: Object,
      default: null
    },
    pvzList: {
      type: Array,
      default: () => []
    },
    selectedPvzId: {
      type: String,
      default: null
    },
    selectedDeliveryType: {
      type: String,
      default: null
    },
    closestPvz: {
      type: Object,
      default: null
    },
    fastestPvz: {
      type: Object,
      default: null
    },
    cheapestPvz: {
      type: Object,
      default: null
    },
    selectedPvz: {
      type: Object,
      default: null
    },
    specialPvzList: {
      type: Array,
      default: () => []
    },
    regularPvzList: {
      type: Array,
      default: () => []
    },
    courierPrice: {
      type: Number,
      required: true
    }
  },
  emits: ['close', 'select-pvz', 'select-courier']
}
</script>

<style scoped>
/* Базовые стили для шторки */
.drawer-container {
  transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 16px 16px 0 0;
  max-height: 15vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* Развернутое состояние */
.drawer-container.drawer-expanded {
  max-height: 40vh;
}

/* Контент шторки */
.drawer-content {
  opacity: 0.6;
  transition: opacity 0.15s ease-in-out,
              max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
  max-height: calc(15vh - 60px);
  overflow: hidden;
  flex: 0 0 auto;
}

.drawer-content-expanded {
  opacity: 1;
  pointer-events: auto;
  max-height: calc(40vh - 60px);
  overflow-y: auto;
  flex: 1 1 auto;
  transition: opacity 0.2s ease-in-out 0.1s,
              max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Анимация появления/исчезновения шторки */
.drawer-enter-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              opacity 0.3s ease-in-out;
}

.drawer-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
              opacity 0.3s ease-in-out;
}

.drawer-enter-from {
  transform: translateY(100%);
  opacity: 0;
}

.drawer-enter-to {
  transform: translateY(0);
  opacity: 1;
}

.drawer-leave-from {
  transform: translateY(0);
  opacity: 1;
}

.drawer-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>

