<script setup lang="ts">
import { computed, inject, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { ArrowLeft, Save, X } from 'lucide-vue-next'
import { useArticlesStore } from '../stores/articles'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

const articles = useArticlesStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const articleId = computed(() => (route.name === 'article-edit' ? Number(route.params.id) : null))
const isEditMode = computed(() => Number.isFinite(articleId.value))

const prepareForm = async () => {
  if (isEditMode.value && articleId.value) {
    const article = await articles.fetchDetail(articleId.value)
    if (article) {
      articles.editingId = article.id
      articles.editor = {
        title: article.title,
        preview: article.preview,
        content: article.content,
      }
    }
    return
  }
  articles.cancelEdit()
}

const submit = async () => {
  if (!auth.isAuthenticated) {
    notify?.('请先登录后保存资讯', 'error')
    return
  }
  try {
    const saved = isEditMode.value && articleId.value ? await articles.updateExistingArticle(articleId.value, articles.editor) : await articles.createNewArticle(articles.editor)
    notify?.('资讯保存成功')
    void router.push(`/articles/${saved.id}`)
  } catch (err) {
    notify?.(auth.handleProtectedRequestError(err, '资讯保存失败'), 'error')
  }
}

onMounted(prepareForm)
watch(articleId, prepareForm)
</script>

<template>
  <div class="article-editor-page">
    <div class="detail-toolbar">
      <RouterLink to="/articles">
        <BaseButton :icon="ArrowLeft">返回资讯社区</BaseButton>
      </RouterLink>
    </div>

    <section class="panel article-editor">
      <div class="panel__header">
        <div>
          <h2>{{ isEditMode ? '编辑资讯' : '发布资讯' }}</h2>
          <p>{{ auth.isAuthenticated ? '保存后将进入资讯详情页' : '请先登录后再保存资讯' }}</p>
        </div>
        <div class="editor-mode">{{ isEditMode ? `#${articleId}` : 'New' }}</div>
      </div>

      <form class="editor-form" @submit.prevent="submit">
        <BaseField label="标题" required>
          <input v-model="articles.editor.title" class="control" maxlength="100" placeholder="请输入资讯标题" />
        </BaseField>
        <BaseField label="摘要 / 预览" required>
          <input v-model="articles.editor.preview" class="control" maxlength="200" placeholder="请输入资讯预览" />
        </BaseField>
        <BaseField label="内容" required>
          <textarea v-model="articles.editor.content" class="control textarea textarea--article" maxlength="5000" placeholder="请输入资讯内容，支持 Markdown..." />
        </BaseField>
        <div class="form-actions">
          <BaseButton variant="secondary" :icon="X" type="button" @click="articles.cancelEdit">清空</BaseButton>
          <BaseButton variant="primary" :icon="Save" type="submit" :disabled="!auth.isAuthenticated || articles.detailLoading">保存资讯</BaseButton>
        </div>
      </form>
    </section>
  </div>
</template>
