<script setup lang="ts">
import { computed, inject } from 'vue'
import { ArrowLeftRight, RefreshCw } from 'lucide-vue-next'
import { currencyOptions, useRatesStore } from '../stores/rates'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

const rates = useRatesStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const resultAmount = computed(() => {
  const value = rates.conversion?.convertedAmount
  if (value === undefined || value === null) {
    const latest = Number(rates.latestPrimary?.rate ?? 7.1988)
    return Number(rates.amount || 0) * latest
  }
  return Number(value)
})

const resultText = computed(() => `${resultAmount.value.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${rates.quote}`)
const latestRateText = computed(() => rates.conversion?.rate ?? rates.latestPrimary?.rate ?? '7.1988')
const latestDateText = computed(() => rates.conversion?.date ?? rates.latestPrimary?.date ?? '2026-05-17')

const submit = async () => {
  try {
    await rates.convert()
    notify?.('换算完成')
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '换算失败', 'error')
  }
}
</script>

<template>
  <section class="panel converter-panel">
    <div class="panel__header">
      <div>
        <h2>汇率换算</h2>
        <p>使用后端最新汇率接口完成实时换算</p>
      </div>
      <BaseButton variant="ghost" :icon="RefreshCw" :loading="rates.loading" @click="submit">使用最新汇率</BaseButton>
    </div>

    <form class="converter-grid" @submit.prevent="submit">
      <BaseField label="金额">
        <input v-model="rates.amount" class="control control--large" type="number" min="0" step="0.01" />
      </BaseField>

      <BaseField label="从">
        <select v-model="rates.base" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">
            {{ item.flag }} {{ item.label }}
          </option>
        </select>
      </BaseField>

      <button class="swap-button" type="button" aria-label="交换币种" @click="rates.swap">
        <ArrowLeftRight :size="18" />
      </button>

      <BaseField label="到">
        <select v-model="rates.quote" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">
            {{ item.flag }} {{ item.label }}
          </option>
        </select>
      </BaseField>

      <BaseButton class="converter-submit" variant="primary" type="submit" :loading="rates.loading">换算</BaseButton>
    </form>

    <div class="converter-result">
      <span>换算结果</span>
      <strong>{{ resultText }}</strong>
      <p>1 {{ rates.base }} = {{ latestRateText }} {{ rates.quote }} · {{ latestDateText }}</p>
    </div>
  </section>
</template>
