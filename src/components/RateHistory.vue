<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { LineChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import { Search } from 'lucide-vue-next'
import { currencyOptions, useRatesStore } from '../stores/rates'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

echarts.use([GridComponent, TooltipComponent, LineChart, CanvasRenderer])

const props = defineProps<{
  compact?: boolean
}>()

const rates = useRatesStore()
const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')
const chartEl = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const fallbackRows = [
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.1988', rateDate: '2026-05-17', fetchedAt: '2026-05-17 10:30:21' },
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.1737', rateDate: '2026-05-16', fetchedAt: '2026-05-16 10:30:21' },
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.1424', rateDate: '2026-05-15', fetchedAt: '2026-05-15 10:30:21' },
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.1052', rateDate: '2026-05-14', fetchedAt: '2026-05-14 10:30:21' },
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: '7.0826', rateDate: '2026-05-13', fetchedAt: '2026-05-13 10:30:21' },
]

const rows = computed(() => {
  if (rates.history.length > 0) return rates.history
  if (props.compact && !rates.historyQueried) return fallbackRows
  return []
})

const emptyText = computed(() => (rates.historyQueried ? '当前条件没有历史汇率记录' : '请选择币种和日期后查询历史汇率'))

const renderChart = () => {
  if (!chartEl.value) return
  chart ??= echarts.init(chartEl.value)
  const sorted = [...rows.value].sort((a, b) => a.rateDate.localeCompare(b.rateDate))
  chart.setOption({
    color: ['#078b91'],
    grid: { left: 34, right: 16, top: 14, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: sorted.map((item) => item.rateDate.slice(5)),
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitLine: { lineStyle: { color: '#e8eef4' } },
    },
    series: [
      {
        type: 'line',
        data: sorted.map((item) => Number(item.rate)),
        smooth: true,
        symbolSize: 7,
        areaStyle: { color: 'rgba(7, 139, 145, 0.1)' },
      },
    ],
  })
}

const submit = async () => {
  if (!auth.isAuthenticated) {
    notify?.('请先登录后查询历史汇率', 'error')
    return
  }
  try {
    const result = await rates.fetchHistory()
    notify?.(result.length > 0 ? `查询完成，共 ${result.length} 条历史汇率` : '当前条件没有历史汇率记录')
  } catch (err) {
    notify?.(auth.handleProtectedRequestError(err, '查询失败'), 'error')
  }
}

watch(rows, renderChart, { deep: true })
onMounted(() => {
  renderChart()
  window.addEventListener('resize', () => chart?.resize())
})
</script>

<template>
  <section class="panel history-panel">
    <div class="panel__header">
      <div>
        <h2>历史汇率</h2>
        <p>{{ auth.isAuthenticated ? '查询已持久化到 MySQL 的汇率记录' : '登录后可查询后端历史汇率' }}</p>
      </div>
    </div>

    <form class="filter-grid" @submit.prevent="submit">
      <BaseField label="基础货币">
        <select v-model="rates.historyBase" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
      </BaseField>
      <BaseField label="目标货币">
        <select v-model="rates.historyQuote" class="control">
          <option v-for="item in currencyOptions" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
      </BaseField>
      <BaseField label="开始日期">
        <input v-model="rates.startDate" class="control" type="date" />
      </BaseField>
      <BaseField label="结束日期">
        <input v-model="rates.endDate" class="control" type="date" />
      </BaseField>
      <BaseButton variant="primary" :icon="Search" :loading="rates.historyLoading" type="submit">查询</BaseButton>
    </form>

    <div v-if="!compact" ref="chartEl" class="history-chart"></div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>fromCurrency</th>
            <th>toCurrency</th>
            <th>rate</th>
            <th>rateDate</th>
            <th v-if="!compact">fetchedAt</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in rows.slice(0, compact ? 3 : 8)" :key="`${item.fromCurrency}-${item.toCurrency}-${item.rateDate}`">
            <td>{{ item.fromCurrency }}</td>
            <td>{{ item.toCurrency }}</td>
            <td>{{ item.rate }}</td>
            <td>{{ item.rateDate }}</td>
            <td v-if="!compact">{{ item.fetchedAt }}</td>
          </tr>
          <tr v-if="rows.length === 0">
            <td :colspan="compact ? 4 : 5" class="table-empty">{{ emptyText }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
