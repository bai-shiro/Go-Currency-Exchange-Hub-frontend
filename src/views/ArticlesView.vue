<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import ArticleList from '../components/ArticleList.vue'
import BaseButton from '../components/BaseButton.vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="community-page">
    <section class="community-hero">
      <div>
        <h2>资讯社区</h2>
        <p>浏览汇率知识、市场观察和社区资讯，列表仅展示标题、预览与点赞数。</p>
      </div>
      <RouterLink v-if="auth.isAuthenticated" to="/articles/new">
        <BaseButton variant="primary" :icon="Plus" :disabled="!auth.isAuthenticated">新建资讯</BaseButton>
      </RouterLink>
      <BaseButton v-else variant="primary" :icon="Plus" disabled>登录后新建</BaseButton>
    </section>

    <ArticleList />
  </div>
</template>
