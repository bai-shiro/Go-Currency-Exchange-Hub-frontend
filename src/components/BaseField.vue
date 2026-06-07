<script setup lang="ts">
defineProps<{
  label: string
  required?: boolean
}>()
</script>

<template>
  <label class="field">
    <span class="field__label">{{ label }} <b v-if="required">*</b></span>
    <slot />
  </label>
</template>
