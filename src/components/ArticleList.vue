<script setup lang="ts">
import { inject, onMounted } from 'vue'
import { Edit3, FileText, ThumbsUp, Trash2 } from 'lucide-vue-next'
import { useArticlesStore } from '../stores/articles'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'

defineProps<{
  compact?: boolean
}>()

const articles = useArticlesStore()
const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const requireLogin = () => {
  if (auth.isAuthenticated) return true
  notify?.('请先登录后执行该操作', 'error')
  return false
}

const like = async (id: number) => {
  if (!requireLogin()) return
  try {
    await articles.toggleLike(id)
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '点赞失败', 'error')
  }
}

const remove = async (id: number) => {
  if (!requireLogin()) return
  if (!window.confirm('确认删除这篇文章？')) return
  try {
    await articles.deleteArticle(id)
    notify?.('文章已删除')
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '删除失败', 'error')
  }
}

onMounted(() => {
  void articles.fetchPage()
  articles.articles.forEach((item) => void articles.fetchLikes(item.id))
})
</script>

<template>
  <section class="panel article-list-panel">
    <div class="panel__header">
      <div>
        <h2>{{ compact ? '最新文章' : '文章列表' }}</h2>
        <p>共 {{ articles.total }} 条内容</p>
      </div>
    </div>

    <div class="article-list">
      <article v-for="article in articles.articles.slice(0, compact ? 3 : 10)" :key="article.id" class="article-row" @click="articles.fetchDetail(article.id)">
        <div class="article-thumb">
          <FileText :size="34" :stroke-width="1.8" />
        </div>
        <div class="article-row__content">
          <h3>{{ article.title }}</h3>
          <p>{{ article.preview }}</p>
        </div>
        <div class="article-row__meta">
          <button class="icon-stat" type="button" :class="{ active: articles.liked[article.id] }" @click.stop="like(article.id)">
            <ThumbsUp :size="16" />
            <span>{{ articles.likes[article.id] ?? 0 }}</span>
          </button>
          <BaseButton v-if="!compact" variant="ghost" :icon="Edit3" :disabled="!auth.isAuthenticated" @click.stop="articles.editArticle(article)">编辑</BaseButton>
          <BaseButton v-if="!compact" variant="danger" :icon="Trash2" :disabled="!auth.isAuthenticated" @click.stop="remove(article.id)">删除</BaseButton>
        </div>
      </article>
    </div>
  </section>
</template>
