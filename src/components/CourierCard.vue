<template>
  <div
    @click="$emit('select')"
    :class="[
      'p-3 sm:p-4 rounded-sm border cursor-pointer transition-all',
      isSelected
        ? 'border-lamoda-black bg-lamoda-gray-50'
        : 'border-lamoda-gray-200 bg-white hover:border-lamoda-black'
    ]"
  >
    <div class="flex items-start justify-between mb-2">
      <div class="flex items-center gap-2">
        <span class="px-2 py-0.5 text-xs font-normal rounded-sm bg-lamoda-gray-200 text-lamoda-black">
          Доставка курьером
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
    <h3 class="font-normal text-sm text-lamoda-black mb-1">Доставка курьером</h3>
    <p class="text-xs text-lamoda-gray-600 mb-2 break-words line-clamp-1">Доставка по адресу: {{ address || '' }}</p>
    <div class="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
      <div class="flex items-center gap-1 text-lamoda-gray-600">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>1-2 дня</span>
      </div>
      <div class="flex items-center gap-1 text-lamoda-gray-600">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="font-normal text-lamoda-black">{{ price }} ₽</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CourierCard',
  props: {
    address: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: true
    },
    isSelected: {
      type: Boolean,
      default: false
    }
  },
  emits: ['select']
}
</script>

