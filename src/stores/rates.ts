import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as ratesApi from '../api/rates'
import type { ConvertResponse, CreateRatePayload, LatestRateResponse, RateResponse } from '../types/api'

const fallbackPairs: LatestRateResponse[] = [
  { base: 'USD', quote: 'CNY', rate: '7.1988', date: '2026-05-17' },
  { base: 'EUR', quote: 'USD', rate: '1.0865', date: '2026-05-17' },
  { base: 'GBP', quote: 'JPY', rate: '195.472', date: '2026-05-17' },
]

export const currencyOptions = [
  { code: 'USD', label: 'USD 美元', flag: '🇺🇸' },
  { code: 'CNY', label: 'CNY 人民币', flag: '🇨🇳' },
  { code: 'EUR', label: 'EUR 欧元', flag: '🇪🇺' },
  { code: 'JPY', label: 'JPY 日元', flag: '🇯🇵' },
  { code: 'GBP', label: 'GBP 英镑', flag: '🇬🇧' },
]

export const useRatesStore = defineStore('rates', () => {
  const amount = ref('1000')
  const base = ref('USD')
  const quote = ref('CNY')
  const latestCards = ref<LatestRateResponse[]>(fallbackPairs)
  const latestAll = ref<RateResponse[]>([])
  const conversion = ref<ConvertResponse | null>(null)
  const history = ref<RateResponse[]>([])
  const historyBase = ref('USD')
  const historyQuote = ref('CNY')
  const startDate = ref('2026-05-10')
  const endDate = ref('2026-05-17')
  const historyQueried = ref(false)
  const loading = ref(false)
  const historyLoading = ref(false)
  const error = ref('')
  const status = ref<'unknown' | 'online' | 'offline'>('unknown')

  const latestPrimary = computed(() => latestCards.value.find((pair) => pair.base === base.value && pair.quote === quote.value))

  const normalizeCurrency = (value: string) => value.trim().toUpperCase()

  const requireCurrencyPair = (from: string, to: string) => {
    const normalizedFrom = normalizeCurrency(from)
    const normalizedTo = normalizeCurrency(to)
    if (normalizedFrom.length !== 3 || normalizedTo.length !== 3 || normalizedFrom === normalizedTo) {
      throw new Error('请输入不同的 3 位币种代码')
    }
    return { from: normalizedFrom, to: normalizedTo }
  }

  const fetchLatestPair = async (from = base.value, to = quote.value) => {
    const pair = requireCurrencyPair(from, to)
    loading.value = true
    error.value = ''
    try {
      const latest = await ratesApi.fetchLatestPair(pair.from, pair.to)
      status.value = 'online'
      const others = latestCards.value.filter((item) => !(item.base === latest.base && item.quote === latest.quote))
      latestCards.value = [latest, ...others].slice(0, 5)
      return latest
    } catch (err) {
      status.value = 'offline'
      error.value = err instanceof Error ? err.message : '获取最新汇率失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const refreshDefaultPairs = async () => {
    const pairs = [
      ['USD', 'CNY'],
      ['EUR', 'USD'],
      ['GBP', 'JPY'],
    ]
    const results: LatestRateResponse[] = []
    for (const [from, to] of pairs) {
      try {
        results.push(await ratesApi.fetchLatestPair(from, to))
      } catch {
        const fallback = fallbackPairs.find((item) => item.base === from && item.quote === to)
        if (fallback) results.push(fallback)
      }
    }
    latestCards.value = results
    status.value = results.some((item) => !fallbackPairs.includes(item)) ? 'online' : 'offline'
  }

  const convert = async () => {
    const pair = requireCurrencyPair(base.value, quote.value)
    if (!amount.value || Number(amount.value) <= 0) {
      throw new Error('金额必须大于 0')
    }
    loading.value = true
    error.value = ''
    try {
      conversion.value = await ratesApi.convertRate(pair.from, pair.to, amount.value)
      status.value = 'online'
      return conversion.value
    } catch (err) {
      status.value = 'offline'
      error.value = err instanceof Error ? err.message : '汇率换算失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchLatestAll = async () => {
    latestAll.value = await ratesApi.fetchLatestAll()
  }

  const fetchHistory = async () => {
    const pair = requireCurrencyPair(historyBase.value, historyQuote.value)
    if (!startDate.value || !endDate.value) {
      throw new Error('请选择日期范围')
    }
    historyLoading.value = true
    error.value = ''
    try {
      history.value = await ratesApi.fetchHistory(pair.from, pair.to, startDate.value, endDate.value)
      historyQueried.value = true
      return history.value
    } catch (err) {
      error.value = err instanceof Error ? err.message : '历史汇率查询失败'
      throw err
    } finally {
      historyLoading.value = false
    }
  }

  const createRate = async (payload: CreateRatePayload) => {
    const pair = requireCurrencyPair(payload.fromCurrency, payload.toCurrency)
    if (!payload.rate || Number(payload.rate) <= 0) {
      throw new Error('汇率必须大于 0')
    }
    const created = await ratesApi.createRate({
      fromCurrency: pair.from,
      toCurrency: pair.to,
      rate: payload.rate,
      rateDate: payload.rateDate,
    })
    history.value = [created, ...history.value.filter((item) => item.rateDate !== created.rateDate)]
    return created
  }

  const swap = () => {
    const currentBase = base.value
    base.value = quote.value
    quote.value = currentBase
  }

  return {
    amount,
    base,
    quote,
    latestCards,
    latestAll,
    conversion,
    history,
    historyBase,
    historyQuote,
    startDate,
    endDate,
    historyQueried,
    loading,
    historyLoading,
    error,
    status,
    latestPrimary,
    fetchLatestPair,
    refreshDefaultPairs,
    convert,
    fetchLatestAll,
    fetchHistory,
    createRate,
    swap,
  }
})
