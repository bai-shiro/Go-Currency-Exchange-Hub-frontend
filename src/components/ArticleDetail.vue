<script setup lang="ts">
import { Heart } from 'lucide-vue-next'
import { useArticlesStore } from '../stores/articles'

const articles = useArticlesStore()
</script>

<template>
  <section class="panel article-detail">
    <div class="panel__header">
      <div>
        <h2>资讯预览与操作</h2>
        <p>{{ articles.currentArticle ? '当前选中资讯' : '请选择一篇资讯' }}</p>
      </div>
    </div>

    <article v-if="articles.currentArticle" class="article-preview">
      <div class="article-preview__image"></div>
      <div>
        <h3>{{ articles.currentArticle.title }}</h3>
        <p class="article-preview__summary">{{ articles.currentArticle.preview }}</p>
        <p>{{ articles.currentArticle.content }}</p>
        <div class="article-preview__footer">
          <Heart :size="16" />
          <span>{{ articles.likes[articles.currentArticle.id] ?? 0 }} 次点赞</span>
        </div>
      </div>
    </article>
  </section>
</template>
