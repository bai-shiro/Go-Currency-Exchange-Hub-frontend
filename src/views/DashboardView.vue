<script setup lang="ts">
import { FileText, Plus } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import AuthPanel from '../components/AuthPanel.vue'
import ArticleList from '../components/ArticleList.vue'
import BaseButton from '../components/BaseButton.vue'
import LiveRateCards from '../components/LiveRateCards.vue'
import RateConverter from '../components/RateConverter.vue'
import RateHistory from '../components/RateHistory.vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="dashboard-layout">
    <main class="dashboard-main">
      <RateConverter />
      <RateHistory compact />
      <ArticleList compact />
    </main>

    <aside class="dashboard-side">
      <LiveRateCards />
      <AuthPanel />
      <section class="panel quick-actions">
        <div class="panel__header">
          <div>
            <h2>快捷入口</h2>
            <p>进入资讯社区阅读、发布与管理内容</p>
          </div>
        </div>
        <div class="quick-actions__grid">
          <RouterLink to="/articles">
            <BaseButton :icon="FileText">浏览资讯</BaseButton>
          </RouterLink>
          <RouterLink v-if="auth.isAuthenticated" to="/articles/new">
            <BaseButton variant="primary" :icon="Plus">新建资讯</BaseButton>
          </RouterLink>
          <BaseButton v-else variant="primary" :icon="Plus" disabled>登录后新建</BaseButton>
        </div>
      </section>
    </aside>
  </div>
</template>
