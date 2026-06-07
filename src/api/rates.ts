import { apiClient } from './client'
import type { ConvertResponse, CreateRatePayload, LatestRateResponse, RateResponse } from '../types/api'

export const fetchLatestPair = async (base: string, quote: string) => {
  const response = await apiClient.get<LatestRateResponse>('/rates/latest', {
    params: { base, quote },
  })
  return response.data
}

export const fetchLatestAll = async () => {
  const response = await apiClient.get<RateResponse[]>('/rates/latest/all')
  return response.data
}

export const convertRate = async (base: string, quote: string, amount: string) => {
  const response = await apiClient.get<ConvertResponse>('/rates/convert', {
    params: { base, quote, amount },
  })
  return response.data
}

export const fetchHistory = async (base: string, quote: string, startDate: string, endDate: string) => {
  const response = await apiClient.get<RateResponse[]>('/rates/history', {
    params: { base, quote, startDate, endDate },
  })
  return response.data
}

export const createRate = async (payload: CreateRatePayload) => {
  const response = await apiClient.post<RateResponse>('/rates/create', payload)
  return response.data
}
