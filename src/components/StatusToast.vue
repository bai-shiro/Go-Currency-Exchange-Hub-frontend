<script setup lang="ts">
import { CheckCircle, CircleX, X } from 'lucide-vue-next'

defineProps<{
  items: Array<{ id: number; type: 'success' | 'error'; message: string }>
}>()

const emit = defineEmits<{
  dismiss: [id: number]
}>()
</script>

<template>
  <div class="toast-stack" aria-live="polite">
    <div v-for="item in items" :key="item.id" class="toast" :class="`toast--${item.type}`">
      <CheckCircle v-if="item.type === 'success'" :size="18" />
      <CircleX v-else :size="18" />
      <span>{{ item.message }}</span>
      <button type="button" aria-label="关闭通知" @click="emit('dismiss', item.id)">
        <X :size="14" />
      </button>
    </div>
  </div>
</template>
