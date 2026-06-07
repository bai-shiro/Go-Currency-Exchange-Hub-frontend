import axios, { AxiosError } from 'axios'
import type { ApiBody } from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
})

export const getApiBaseUrl = () => API_BASE_URL

export const setAuthTokenGetter = (getter: () => string | null) => {
  tokenGetter = getter
}

let tokenGetter: () => string | null = () => localStorage.getItem('geh_access_token')

apiClient.interceptors.request.use((config) => {
  const token = tokenGetter()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    const body = response.data as ApiBody<unknown>
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 0) {
        return { ...response, data: body.data }
      }
      throw new Error(body.message || '请求失败')
    }
    return response
  },
  (error: AxiosError<{ code?: number; message?: string; Error?: string }>) => {
    const payload = error.response?.data
    const message = payload?.message || payload?.Error || error.message || '网络请求失败'
    return Promise.reject(new Error(message))
  },
)
