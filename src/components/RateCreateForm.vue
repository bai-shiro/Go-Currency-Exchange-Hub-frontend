<script setup lang="ts">
import { inject, reactive } from 'vue'
import { Save } from 'lucide-vue-next'
import { currencyOptions, useRatesStore } from '../stores/rates'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

const rates = useRatesStore()
const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const form = reactive({
  fromCurrency: 'USD',
  toCurrency: 'CNY',
  rate: '7.1988',
  rateDate: '2026-05-17',
})

const submit = async () => {
  if (!auth.isAuthenticated) {
    notify?.('请先登录后创建汇率', 'error')
    return
  }
  try {
    await rates.createRate(form)
    notify?.(`创建汇率成功：${form.fromCurrency} -> ${form.toCurrency}`)
  } catch (err) {
    notify?.(auth.handleProtectedRequestError(err, '创建失败'), 'error')
  }
}
</script>

<template>
  <section class="panel">
    <div class="panel__header">
      <div>
        <h2>手动创建汇率</h2>
        <p>Authorization: Bearer accessToken</p>
      </div>
    </div>

    <form class="rate-create-grid" @submit.prevent="submit">
      <BaseField label="基础货币 (From)">
        <select v-model="form.fromCurrency" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
      </BaseField>
      <BaseField label="目标货币 (To)">
        <select v-model="form.toCurrency" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
      </BaseField>
      <BaseField label="汇率">
        <input v-model="form.rate" class="control" type="number" min="0" step="0.0001" />
      </BaseField>
      <BaseField label="汇率日期">
        <input v-model="form.rateDate" class="control" type="date" />
      </BaseField>
      <BaseButton variant="primary" :icon="Save" type="submit" :disabled="!auth.isAuthenticated">提交创建</BaseButton>
    </form>
  </section>
</template>
