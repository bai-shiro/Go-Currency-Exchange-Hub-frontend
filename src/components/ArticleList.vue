<script setup lang="ts">
import { computed, inject, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ChevronLeft, ChevronRight, Edit3, FileText, ThumbsUp, Trash2 } from 'lucide-vue-next'
import { useArticlesStore } from '../stores/articles'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'

const props = defineProps<{
  compact?: boolean
}>()

const articles = useArticlesStore()
const auth = useAuthStore()
const router = useRouter()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const visibleArticles = computed(() => articles.articles.slice(0, props.compact ? 3 : articles.pageSize))
const totalPages = computed(() => Math.max(1, Math.ceil(articles.total / articles.pageSize)))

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
    notify?.(auth.handleProtectedRequestError(err, '点赞失败'), 'error')
  }
}

const remove = async (id: number) => {
  if (!requireLogin()) return
  if (!window.confirm('确认删除这篇资讯？')) return
  try {
    await articles.deleteArticle(id)
    await articles.fetchPage(articles.page)
    notify?.('资讯已删除')
  } catch (err) {
    notify?.(auth.handleProtectedRequestError(err, '删除失败'), 'error')
  }
}

const goEdit = (id: number) => {
  if (!requireLogin()) return
  void router.push(`/articles/${id}/edit`)
}

const changePage = async (page: number) => {
  try {
    await articles.changePage(page)
    notify?.(`已加载第 ${articles.page} 页`)
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '分页加载失败', 'error')
  }
}

const changePageSize = async (event: Event) => {
  const nextSize = Number((event.target as HTMLSelectElement).value)
  try {
    await articles.changePageSize(nextSize)
    notify?.(`每页显示 ${nextSize} 条`)
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '分页加载失败', 'error')
  }
}

onMounted(async () => {
  await articles.fetchPage()
})
</script>

<template>
  <section class="panel article-list-panel">
    <div class="panel__header">
      <div>
        <h2>{{ compact ? '最新资讯' : '资讯列表' }}</h2>
        <p>共 {{ articles.total }} 条内容</p>
      </div>
    </div>

    <div class="article-list">
      <article v-for="article in visibleArticles" :key="article.id" class="article-row">
        <div class="article-thumb">
          <FileText :size="34" :stroke-width="1.8" />
        </div>
        <div class="article-row__content">
          <RouterLink class="article-title-link" :to="`/articles/${article.id}`">
            <h3>{{ article.title }}</h3>
          </RouterLink>
          <p>{{ article.preview }}</p>
        </div>
        <div class="article-row__meta">
          <button class="icon-stat" type="button" :class="{ active: articles.liked[article.id] }" @click.stop="like(article.id)">
            <ThumbsUp :size="16" />
            <span>{{ articles.likes[article.id] ?? 0 }}</span>
          </button>
          <BaseButton v-if="!compact" variant="ghost" :icon="Edit3" :disabled="!auth.isAuthenticated" @click.stop="goEdit(article.id)">编辑</BaseButton>
          <BaseButton v-if="!compact" variant="danger" :icon="Trash2" :disabled="!auth.isAuthenticated" @click.stop="remove(article.id)">删除</BaseButton>
        </div>
      </article>
    </div>

    <div v-if="!compact" class="pagination-bar">
      <div class="pagination-bar__meta">
        <span>第 {{ articles.page }} / {{ totalPages }} 页</span>
        <span>共 {{ articles.total }} 条</span>
      </div>
      <div class="pagination-bar__controls">
        <BaseButton :icon="ChevronLeft" :disabled="articles.page <= 1 || articles.loading" @click="changePage(articles.page - 1)">上一页</BaseButton>
        <select class="control page-size-control" :value="articles.pageSize" @change="changePageSize">
          <option :value="5">5 条/页</option>
          <option :value="10">10 条/页</option>
          <option :value="20">20 条/页</option>
          <option :value="50">50 条/页</option>
        </select>
        <BaseButton :icon="ChevronRight" :disabled="articles.page >= totalPages || articles.loading" @click="changePage(articles.page + 1)">下一页</BaseButton>
      </div>
    </div>
  </section>
</template>
