<script setup lang="ts">
import { computed, inject, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ArrowLeft, Edit3, ThumbsUp } from 'lucide-vue-next'
import BaseButton from '../components/BaseButton.vue'
import { useArticlesStore } from '../stores/articles'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const articles = useArticlesStore()
const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const articleId = computed(() => Number(route.params.id))

const load = async () => {
  if (!Number.isFinite(articleId.value)) return
  await articles.fetchDetail(articleId.value)
}

const like = async () => {
  if (!auth.isAuthenticated) {
    notify?.('请先登录后点赞', 'error')
    return
  }
  try {
    await articles.toggleLike(articleId.value)
  } catch (err) {
    notify?.(auth.handleProtectedRequestError(err, '点赞失败'), 'error')
  }
}

onMounted(load)
watch(articleId, load)
</script>

<template>
  <div class="article-detail-page">
    <div class="detail-toolbar">
      <RouterLink to="/articles">
        <BaseButton :icon="ArrowLeft">返回资讯社区</BaseButton>
      </RouterLink>
      <RouterLink v-if="auth.isAuthenticated && articles.currentArticle" :to="`/articles/${articleId}/edit`">
        <BaseButton variant="primary" :icon="Edit3">编辑资讯</BaseButton>
      </RouterLink>
    </div>

    <article class="panel article-reading-panel">
      <div v-if="articles.detailLoading" class="empty-state">正在加载资讯内容...</div>
      <template v-else-if="articles.currentArticle">
        <header class="article-reading-header">
          <h2>{{ articles.currentArticle.title }}</h2>
          <p>{{ articles.currentArticle.preview }}</p>
          <button class="icon-stat article-like-button" type="button" :class="{ active: articles.liked[articleId] }" @click="like">
            <ThumbsUp :size="17" />
            <span>{{ articles.likes[articleId] ?? 0 }}</span>
          </button>
        </header>
        <div class="article-reading-body">
          {{ articles.currentArticle.content }}
        </div>
      </template>
      <div v-else class="empty-state">未找到这篇资讯。</div>
    </article>
  </div>
</template>
