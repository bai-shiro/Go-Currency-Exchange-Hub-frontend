<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  icon?: Component
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>()
</script>

<template>
  <button
    class="base-button"
    :class="[`base-button--${variant ?? 'secondary'}`, { 'is-loading': loading }]"
    :disabled="disabled || loading"
    :type="type ?? 'button'"
  >
    <component :is="icon" v-if="icon" :size="16" stroke-width="2" />
    <span><slot /></span>
  </button>
</template>
