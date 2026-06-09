<script setup lang="ts">
import { computed, inject, reactive, ref } from 'vue'
import { KeyRound, LogIn, LogOut, RefreshCw } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')
const mode = ref<'login' | 'register'>('login')
const form = reactive({ username: '', password: '' })

const accessText = computed(() => formatSeconds(auth.accessRemainingSeconds))
const refreshText = computed(() => formatSeconds(auth.refreshRemainingSeconds))

const formatSeconds = (seconds: number) => {
  if (!seconds) return '未登录'
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${Math.max(1, minutes)}m`
}

const submit = async () => {
  if (!form.username.trim() || !form.password.trim()) {
    notify?.('请输入用户名和密码', 'error')
    return
  }
  try {
    const message = mode.value === 'login' ? await auth.login(form.username, form.password) : await auth.register(form.username, form.password)
    notify?.(message)
    mode.value = 'login'
    form.password = ''
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '认证失败', 'error')
  }
}

const refresh = async () => {
  try {
    const message = await auth.refresh()
    notify?.(message)
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '刷新失败', 'error')
  }
}

const logout = async () => {
  await auth.logout()
  notify?.('已退出登录')
}
</script>

<template>
  <section class="panel auth-panel">
    <div class="panel__header">
      <div>
        <h2>登录 / 会话</h2>
        <p>{{ auth.isAuthenticated ? `当前用户：${auth.username}` : '登录后开放写操作' }}</p>
      </div>
      <KeyRound :size="20" />
    </div>

    <template v-if="!auth.isAuthenticated">
      <div class="segmented">
        <button :class="{ active: mode === 'login' }" type="button" @click="mode = 'login'">登录</button>
        <button :class="{ active: mode === 'register' }" type="button" @click="mode = 'register'">注册</button>
      </div>

      <form class="auth-form" @submit.prevent="submit">
        <BaseField label="用户名">
          <input v-model="form.username" class="control" autocomplete="username" placeholder="请输入用户名" />
        </BaseField>
        <BaseField label="密码">
          <input v-model="form.password" class="control" autocomplete="current-password" placeholder="请输入密码" type="password" />
        </BaseField>
        <BaseButton variant="primary" :icon="LogIn" :loading="auth.loading" type="submit">
          {{ mode === 'login' ? '登录' : '注册' }}
        </BaseButton>
      </form>
    </template>

    <div class="session-box" :class="{ 'session-box--signed-in': auth.isAuthenticated }">
      <div>
        <span>会话状态</span>
        <strong :class="{ muted: !auth.isAuthenticated }">{{ auth.isAuthenticated ? '已登录' : '未登录' }}</strong>
      </div>
      <div>
        <span>AccessToken</span>
        <strong>{{ accessText }}</strong>
      </div>
      <div>
        <span>RefreshToken</span>
        <strong>{{ refreshText }}</strong>
      </div>
      <div v-if="auth.isAuthenticated">
        <span>当前用户</span>
        <strong>{{ auth.username }}</strong>
      </div>
      <div class="session-actions">
        <BaseButton variant="ghost" :icon="RefreshCw" :disabled="!auth.refreshToken" @click="refresh">刷新 Token</BaseButton>
        <BaseButton v-if="auth.isAuthenticated" variant="danger" :icon="LogOut" @click="logout">退出登录</BaseButton>
      </div>
    </div>
  </section>
</template>
