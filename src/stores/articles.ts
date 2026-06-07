import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as articlesApi from '../api/articles'
import type { ArticlePayload, ArticleResponse } from '../types/api'

const fallbackArticles: ArticleResponse[] = [
  {
    id: 1,
    title: '汇率是如何决定的？',
    preview: '从供需关系、市场机制到央行干预，全面解析汇率形成机制。',
    content: '汇率由外汇市场中的供需关系决定，并受利率、通胀、贸易关系和政策预期影响。',
  },
  {
    id: 2,
    title: '主要货币对解析',
    preview: '了解常见货币对及其影响因素和交易特点。',
    content: 'USD/CNY、EUR/USD、GBP/JPY 等货币对体现不同经济体之间的资金流动与预期。',
  },
  {
    id: 3,
    title: '影响汇率的关键因素有哪些？',
    preview: '经济指标、事件与市场情绪如何影响汇率波动。',
    content: '宏观经济数据、地缘事件、央行政策和市场风险偏好都会影响汇率。',
  },
]

export const useArticlesStore = defineStore('articles', () => {
  const articles = ref<ArticleResponse[]>(fallbackArticles)
  const currentArticle = ref<ArticleResponse | null>(fallbackArticles[0])
  const likes = ref<Record<number, number>>({ 1: 24, 2: 18, 3: 31 })
  const liked = ref<Record<number, boolean>>({})
  const page = ref(1)
  const pageSize = ref(10)
  const total = ref(fallbackArticles.length)
  const loading = ref(false)
  const detailLoading = ref(false)
  const likesLoading = ref(false)
  const error = ref('')
  const editor = ref<ArticlePayload>({ title: '', preview: '', content: '' })
  const editingId = ref<number | null>(null)

  const fetchPage = async (nextPage = page.value) => {
    loading.value = true
    error.value = ''
    try {
      const data = await articlesApi.fetchArticles(nextPage, pageSize.value)
      articles.value = data.list
      page.value = data.page
      pageSize.value = data.page_size
      total.value = data.total
      if (!currentArticle.value || !articles.value.some((item) => item.id === currentArticle.value?.id)) {
        currentArticle.value = articles.value[0] ?? null
      }
      await fetchLikesForArticles(articles.value)
      return data
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资讯列表加载失败'
      return { page: page.value, page_size: pageSize.value, total: total.value, list: articles.value }
    } finally {
      loading.value = false
    }
  }

  const fetchDetail = async (id: number) => {
    detailLoading.value = true
    error.value = ''
    try {
      currentArticle.value = await articlesApi.fetchArticle(id)
      await fetchLikes(id)
      return currentArticle.value
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资讯详情加载失败'
      currentArticle.value = articles.value.find((item) => item.id === id) ?? null
      return currentArticle.value
    } finally {
      detailLoading.value = false
    }
  }

  const fetchLikes = async (id: number) => {
    try {
      const data = await articlesApi.fetchLikes(id)
      likes.value[id] = data.likes
      return data.likes
    } catch {
      return likes.value[id] ?? 0
    }
  }

  const fetchLikesForArticles = async (items = articles.value) => {
    likesLoading.value = true
    try {
      await Promise.all(items.map((item) => fetchLikes(item.id)))
    } finally {
      likesLoading.value = false
    }
  }

  const validateArticle = (payload: ArticlePayload) => {
    if (!payload.title.trim() || !payload.preview.trim() || !payload.content.trim()) {
      throw new Error('标题、预览和内容不能为空')
    }
  }

  const createNewArticle = async (payload: ArticlePayload) => {
    validateArticle(payload)
    const created = await articlesApi.createArticle(payload)
    articles.value = [created, ...articles.value]
    total.value += 1
    currentArticle.value = created
    likes.value[created.id] = 0
    cancelEdit()
    return created
  }

  const updateExistingArticle = async (id: number, payload: ArticlePayload) => {
    validateArticle(payload)
    const updated = await articlesApi.updateArticle(id, payload)
    articles.value = articles.value.map((item) => (item.id === updated.id ? updated : item))
    currentArticle.value = updated
    cancelEdit()
    return updated
  }

  const saveArticle = async () => {
    return editingId.value ? updateExistingArticle(editingId.value, editor.value) : createNewArticle(editor.value)
  }

  const editArticle = (article: ArticleResponse) => {
    editingId.value = article.id
    editor.value = {
      title: article.title,
      preview: article.preview,
      content: article.content,
    }
  }

  const cancelEdit = () => {
    editingId.value = null
    editor.value = { title: '', preview: '', content: '' }
  }

  const deleteArticle = async (id: number) => {
    await articlesApi.deleteArticle(id)
    articles.value = articles.value.filter((item) => item.id !== id)
    total.value = Math.max(0, total.value - 1)
    if (currentArticle.value?.id === id) {
      currentArticle.value = articles.value[0] ?? null
    }
  }

  const toggleLike = async (id: number) => {
    const data = await articlesApi.toggleLike(id)
    liked.value[id] = data.liked
    likes.value[id] = data.likes
    return data
  }

  const changePage = async (nextPage: number) => {
    const maxPage = Math.max(1, Math.ceil(total.value / pageSize.value))
    return fetchPage(Math.min(Math.max(1, nextPage), maxPage))
  }

  const changePageSize = async (nextPageSize: number) => {
    pageSize.value = nextPageSize
    return fetchPage(1)
  }

  return {
    articles,
    currentArticle,
    likes,
    liked,
    page,
    pageSize,
    total,
    loading,
    detailLoading,
    likesLoading,
    error,
    editor,
    editingId,
    fetchPage,
    fetchDetail,
    fetchLikes,
    fetchLikesForArticles,
    saveArticle,
    createNewArticle,
    updateExistingArticle,
    editArticle,
    cancelEdit,
    deleteArticle,
    toggleLike,
    changePage,
    changePageSize,
  }
})
