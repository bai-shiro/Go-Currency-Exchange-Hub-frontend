import { apiClient } from './client'
import type { AuthPayload, AuthResponse } from '../types/api'

export const login = async (payload: AuthPayload) => {
  const response = await apiClient.post<AuthResponse>('/auth/login', payload)
  return response.data
}

export const register = async (payload: AuthPayload) => {
  const response = await apiClient.post<AuthResponse>('/auth/register', payload)
  return response.data
}

export const refreshToken = async (refreshTokenValue: string) => {
  const response = await apiClient.post<AuthResponse>('/auth/refresh', {
    refreshToken: refreshTokenValue,
  })
  return response.data
}

export const logout = async (refreshTokenValue: string) => {
  const response = await apiClient.post<{ loggedOut: boolean }>('/auth/logout', {
    refreshToken: refreshTokenValue,
  })
  return response.data
}
