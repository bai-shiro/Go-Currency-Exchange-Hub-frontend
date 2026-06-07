<script setup lang="ts">
import { computed, onMounted, provide, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  ArrowLeftRight,
  Clock3,
  FileText,
  Home,
  LogOut,
  RefreshCw,
  User,
} from 'lucide-vue-next'
import { getApiBaseUrl } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { useRatesStore } from '../stores/rates'
import BaseButton from './BaseButton.vue'
import StatusToast from './StatusToast.vue'

type Toast = { id: number; type: 'success' | 'error'; message: string }

const route = useRoute()
const auth = useAuthStore()
const rates = useRatesStore()
const toasts = ref<Toast[]>([])

const navItems = [
  { label: '工作台', to: '/', icon: Home },
  { label: '汇率换算', to: '/convert', icon: ArrowLeftRight },
  { label: '历史汇率', to: '/rates', icon: Clock3 },
  { label: '资讯社区', to: '/articles', icon: FileText },
]

const apiBase = getApiBaseUrl()
const isOnline = computed(() => rates.status === 'online')
const connectionText = computed(() => (isOnline.value ? '已连接' : rates.status === 'offline' ? '未连接' : '检测中'))
const activeTitle = computed(() => navItems.find((item) => route.path === item.to || route.path.startsWith(`${item.to}/`))?.label ?? '工作台')

const notify = (message: string, type: 'success' | 'error' = 'success') => {
  const id = Date.now() + Math.random()
  toasts.value.push({ id, message, type })
  window.setTimeout(() => dismissToast(id), 4200)
}

const dismissToast = (id: number) => {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

provide('notify', notify)

const refreshData = async () => {
  try {
    await rates.refreshDefaultPairs()
    notify('汇率数据已刷新')
  } catch (err) {
    notify(err instanceof Error ? err.message : '刷新失败', 'error')
  }
}

const logout = async () => {
  await auth.logout()
  notify('已退出登录')
}

const formatSeconds = (seconds: number) => {
  if (seconds <= 0) return '已过期'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${Math.max(1, minutes)}m`
}

onMounted(() => {
  void rates.refreshDefaultPairs()
})
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <RouterLink class="brand" to="/">
        <span class="brand__mark">G</span>
        <span>Go Exchange Hub</span>
      </RouterLink>

      <nav class="sidebar__nav" aria-label="主导航">
        <RouterLink v-for="item in navItems" :key="item.to" class="nav-item" :to="item.to">
          <component :is="item.icon" :size="19" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar__footer">
        <div class="meta-line">
          <span>API 基础地址</span>
          <strong>{{ apiBase.replace('/api', '') }}</strong>
        </div>
        <div class="meta-line">
          <span>连接状态</span>
          <strong class="status-dot" :class="{ 'status-dot--online': isOnline }">{{ connectionText }}</strong>
        </div>
        <div class="meta-line">
          <span>版本</span>
          <strong>v1.0.0</strong>
        </div>
      </div>
    </aside>

    <main class="shell-main">
      <header class="topbar">
        <div class="topbar__left">
          <div class="mobile-brand">
            <span class="brand__mark">G</span>
            <strong>Go Exchange Hub</strong>
          </div>
          <h1>{{ activeTitle }}</h1>
          <span class="status-chip">
            <span class="pulse" :class="{ 'pulse--online': isOnline }"></span>
            {{ connectionText }}
          </span>
          <span class="topbar__api">后端地址：{{ apiBase }}</span>
        </div>
        <div class="topbar__actions">
          <span v-if="auth.isAuthenticated" class="token-card">
            Token 剩余 <strong>{{ formatSeconds(auth.accessRemainingSeconds) }}</strong>
          </span>
          <BaseButton :icon="RefreshCw" :loading="rates.loading" @click="refreshData">刷新数据</BaseButton>
          <BaseButton v-if="auth.isAuthenticated" variant="danger" :icon="LogOut" @click="logout">退出登录</BaseButton>
          <div class="user-pill">
            <User :size="18" />
            <span>{{ auth.isAuthenticated ? auth.username : '未登录' }}</span>
          </div>
        </div>
      </header>

      <RouterView />
    </main>

    <nav class="mobile-tabs" aria-label="移动端导航">
      <RouterLink v-for="item in navItems" :key="item.to" class="mobile-tab" :to="item.to">
        <component :is="item.icon" :size="21" />
        <span>{{ item.label.replace('汇率', '') }}</span>
      </RouterLink>
    </nav>

    <StatusToast :items="toasts" @dismiss="dismissToast" />
  </div>
</template>
