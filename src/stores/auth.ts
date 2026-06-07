import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as authApi from '../api/auth'
import { setAuthTokenGetter } from '../api/client'
import type { AuthResponse } from '../types/api'

const STORAGE_KEYS = {
  accessToken: 'geh_access_token',
  refreshToken: 'geh_refresh_token',
  username: 'geh_username',
  accessExpiresAt: 'geh_access_expires_at',
  refreshExpiresAt: 'geh_refresh_expires_at',
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref(localStorage.getItem(STORAGE_KEYS.accessToken) ?? '')
  const refreshToken = ref(localStorage.getItem(STORAGE_KEYS.refreshToken) ?? '')
  const username = ref(localStorage.getItem(STORAGE_KEYS.username) ?? '')
  const accessExpiresAt = ref(Number(localStorage.getItem(STORAGE_KEYS.accessExpiresAt) ?? 0))
  const refreshExpiresAt = ref(Number(localStorage.getItem(STORAGE_KEYS.refreshExpiresAt) ?? 0))
  const loading = ref(false)
  const error = ref('')

  setAuthTokenGetter(() => accessToken.value || null)

  const accessRemainingSeconds = computed(() => Math.max(0, Math.floor((accessExpiresAt.value - Date.now()) / 1000)))
  const refreshRemainingSeconds = computed(() => Math.max(0, Math.floor((refreshExpiresAt.value - Date.now()) / 1000)))
  const isAuthenticated = computed(() => Boolean(accessToken.value && refreshToken.value && accessRemainingSeconds.value > 0 && refreshRemainingSeconds.value > 0))

  const persist = (tokens: AuthResponse, name: string) => {
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken
    username.value = name
    accessExpiresAt.value = Date.now() + tokens.accessTokenExpiresIn * 1000
    refreshExpiresAt.value = Date.now() + tokens.refreshTokenExpiresIn * 1000
    localStorage.setItem(STORAGE_KEYS.accessToken, accessToken.value)
    localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken.value)
    localStorage.setItem(STORAGE_KEYS.username, username.value)
    localStorage.setItem(STORAGE_KEYS.accessExpiresAt, String(accessExpiresAt.value))
    localStorage.setItem(STORAGE_KEYS.refreshExpiresAt, String(refreshExpiresAt.value))
  }

  const clearSession = () => {
    accessToken.value = ''
    refreshToken.value = ''
    username.value = ''
    accessExpiresAt.value = 0
    refreshExpiresAt.value = 0
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
  }

  const login = async (name: string, password: string) => {
    loading.value = true
    error.value = ''
    try {
      const tokens = await authApi.login({ username: name, password })
      persist(tokens, name)
      return '登录成功'
    } catch (err) {
      error.value = err instanceof Error ? err.message : '登录失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const register = async (name: string, password: string) => {
    loading.value = true
    error.value = ''
    try {
      const tokens = await authApi.register({ username: name, password })
      persist(tokens, name)
      return '注册成功'
    } catch (err) {
      error.value = err instanceof Error ? err.message : '注册失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const refresh = async () => {
    if (!refreshToken.value) {
      throw new Error('缺少 refreshToken')
    }
    loading.value = true
    error.value = ''
    try {
      const tokens = await authApi.refreshToken(refreshToken.value)
      persist(tokens, username.value || 'current_user')
      return 'Token 已刷新'
    } catch (err) {
      clearSession()
      error.value = err instanceof Error ? err.message : '刷新失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    const currentRefreshToken = refreshToken.value
    clearSession()
    if (currentRefreshToken) {
      try {
        await authApi.logout(currentRefreshToken)
      } catch {
        // Local logout is authoritative for the UI.
      }
    }
  }

  const handleProtectedRequestError = (err: unknown, fallback = '受保护操作失败') => {
    const message = err instanceof Error ? err.message : fallback
    if (/invalid token|expired|unauthorized|401|jwt|token/i.test(message)) {
      clearSession()
      return 'Token 已失效，请重新登录'
    }
    return message
  }

  return {
    accessToken,
    refreshToken,
    username,
    accessExpiresAt,
    refreshExpiresAt,
    loading,
    error,
    isAuthenticated,
    accessRemainingSeconds,
    refreshRemainingSeconds,
    login,
    register,
    refresh,
    logout,
    clearSession,
    handleProtectedRequestError,
  }
})
