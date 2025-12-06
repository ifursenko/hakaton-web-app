<template>
  <div class="fixed top-0 left-0 right-0 z-10 bg-white">
    <!-- Заголовок -->
    <div class="flex items-center justify-center relative px-4 py-3 border-b border-lamoda-gray-200">
      <button
        @click="handleBack"
        class="absolute left-4 w-6 h-6 flex items-center justify-center text-lamoda-black"
        type="button"
      >
        <svg
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-base font-normal text-lamoda-black">Доставка в г. Москва</h1>
    </div>
    
    <!-- Поле поиска -->
    <div class="px-4 py-3">
      <div class="relative">
        <input
          v-model="searchQuery"
          @focus="showDropdown = true"
          @blur="handleBlur"
          @input="searchAddresses"
          type="text"
          placeholder="Доброслободская улица, 4"
          class="w-full px-4 py-3 pl-12 pr-12 text-sm bg-lamoda-gray-50 border-0 rounded-sm focus:outline-none focus:bg-white focus:ring-1 focus:ring-lamoda-gray-300"
        />
        <!-- Иконка зданий -->
        <svg
          class="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-lamoda-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <!-- Кнопка очистки -->
        <button
          v-if="searchQuery"
          @click="clearSearch"
          @mousedown.prevent
          class="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 flex items-center justify-center text-lamoda-gray-400 hover:text-lamoda-black transition-colors"
          type="button"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <!-- Выпадающий список адресов -->
        <div
          v-if="showDropdown && (searchResults.length > 0 || (searchQuery && !isSearching))"
          class="absolute top-full left-0 right-0 mt-2 bg-white rounded-sm shadow-lg border border-lamoda-gray-200 max-h-96 overflow-y-auto z-20"
        >
          <ul class="py-1">
            <li
              v-if="searchQuery && !isSearching && searchResults.length === 0"
              class="px-4 py-3 text-lamoda-gray-500 text-center text-sm"
            >
              Адреса не найдены
            </li>
            <li
              v-for="(result, index) in searchResults"
              :key="index"
              @mousedown.prevent="handleSelect(result)"
              class="px-4 py-3 hover:bg-lamoda-gray-50 cursor-pointer transition-colors border-b border-lamoda-gray-100 last:border-b-0"
            >
              <p class="font-normal text-sm text-lamoda-black">{{ result.name }}</p>
              <p class="text-xs text-lamoda-gray-600 mt-1">{{ result.address }}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useAddressSearch } from '../composables/useAddressSearch.js'

export default {
  name: 'AddressSearch',
  emits: ['select', 'clear', 'back'],
  setup(props, { emit }) {
    const {
      searchQuery,
      showDropdown,
      searchResults,
      isSearching,
      searchAddresses,
      handleBlur,
      clearSearch: clearSearchInternal,
      closeDropdown
    } = useAddressSearch()

    const clearSearch = () => {
      clearSearchInternal()
      emit('clear')
    }

    const handleSelect = (result) => {
      closeDropdown()
      emit('select', result)
    }

    const handleBack = () => {
      emit('back')
    }

    return {
      searchQuery,
      showDropdown,
      searchResults,
      isSearching,
      searchAddresses,
      handleBlur,
      clearSearch,
      handleSelect,
      handleBack
    }
  }
}
</script>

