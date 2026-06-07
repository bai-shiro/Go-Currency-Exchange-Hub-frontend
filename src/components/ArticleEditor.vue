<script setup lang="ts">
import { inject } from 'vue'
import { Save, X } from 'lucide-vue-next'
import { useArticlesStore } from '../stores/articles'
import { useAuthStore } from '../stores/auth'
import BaseButton from './BaseButton.vue'
import BaseField from './BaseField.vue'

const articles = useArticlesStore()
const auth = useAuthStore()
const notify = inject<(message: string, type?: 'success' | 'error') => void>('notify')

const submit = async () => {
  if (!auth.isAuthenticated) {
    notify?.('请先登录后保存文章', 'error')
    return
  }
  try {
    await articles.saveArticle()
    notify?.('文章保存成功')
  } catch (err) {
    notify?.(err instanceof Error ? err.message : '文章保存失败', 'error')
  }
}
</script>

<template>
  <section class="panel article-editor">
    <div class="panel__header">
      <div>
        <h2>文章发布 / 编辑</h2>
        <p>{{ articles.editingId ? '编辑模式' : '创建模式' }}</p>
      </div>
      <div class="editor-mode">{{ articles.editingId ? `#${articles.editingId}` : 'New' }}</div>
    </div>

    <form class="editor-form" @submit.prevent="submit">
      <BaseField label="标题" required>
        <input v-model="articles.editor.title" class="control" maxlength="100" placeholder="请输入文章标题" />
      </BaseField>
      <BaseField label="摘要 / 预览" required>
        <input v-model="articles.editor.preview" class="control" maxlength="200" placeholder="请输入文章预览" />
      </BaseField>
      <BaseField label="内容" required>
        <textarea v-model="articles.editor.content" class="control textarea" maxlength="5000" placeholder="请输入文章内容，支持 Markdown..." />
      </BaseField>
      <div class="form-actions">
        <BaseButton variant="secondary" :icon="X" @click="articles.cancelEdit">清空</BaseButton>
        <BaseButton variant="primary" :icon="Save" type="submit" :disabled="!auth.isAuthenticated">保存文章</BaseButton>
      </div>
    </form>
  </section>
</template>
