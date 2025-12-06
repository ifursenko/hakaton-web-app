<template>
  <div
    :data-pvz-id="pvz.id"
    @click="$emit('select', pvz)"
    :class="[
      'p-3 sm:p-4 rounded-sm border cursor-pointer transition-all',
      isSelected
        ? 'border-lamoda-black bg-lamoda-gray-50'
        : 'border-lamoda-gray-200 bg-white hover:border-lamoda-black'
    ]"
  >
    <div class="flex items-start justify-between mb-2">
      <div class="flex items-center gap-2 flex-wrap">
        <span 
          v-for="(badge, index) in computedBadges" 
          :key="index"
          :class="['px-2 py-0.5 text-xs font-normal rounded-sm', badge.color]"
        >
          {{ badge.text }}
        </span>
      </div>
      <div
        :class="[
          'w-4 h-4 rounded-sm border-2 flex items-center justify-center flex-shrink-0',
          isSelected
            ? 'border-lamoda-black bg-lamoda-black'
            : 'border-lamoda-gray-300'
        ]"
      >
        <svg
          v-if="isSelected"
          class="w-2.5 h-2.5 text-white"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
        </svg>
      </div>
    </div>
    <h3 class="font-normal text-sm text-lamoda-black mb-1">{{ pvz.name }}</h3>
    <p class="text-xs text-lamoda-gray-600 mb-2 break-words line-clamp-1">{{ pvz.address }}</p>
    <div class="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
      <div class="flex items-center gap-1 text-lamoda-gray-600">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ pvz.workingHours }}</span>
      </div>
      <div class="flex items-center gap-1 text-lamoda-gray-600">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="font-normal text-lamoda-black">{{ pvz.deliveryPrice }} ₽</span>
      </div>
      <div v-if="pvz.deliveryDays" class="flex items-center gap-1 text-lamoda-gray-600">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        <span>{{ pvz.deliveryDays }} дн.</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PvzCard',
  props: {
    pvz: {
      type: Object,
      required: true
    },
    badges: {
      type: Array,
      default: () => []
    },
    // Обратная совместимость со старым API
    badge: {
      type: String,
      default: ''
    },
    badgeColor: {
      type: String,
      default: 'bg-lamoda-gray-100 text-lamoda-black'
    },
    isSelected: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    // Преобразуем старый формат badge в новый формат badges для обратной совместимости
    computedBadges() {
      if (this.badges && this.badges.length > 0) {
        return this.badges
      }
      if (this.badge) {
        return [{ text: this.badge, color: this.badgeColor }]
      }
      return []
    }
  },
  emits: ['select']
}
</script>

