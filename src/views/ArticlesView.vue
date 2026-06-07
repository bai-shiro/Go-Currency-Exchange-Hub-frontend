<script setup lang="ts">
import ArticleDetail from '../components/ArticleDetail.vue'
import ArticleEditor from '../components/ArticleEditor.vue'
import ArticleList from '../components/ArticleList.vue'
</script>

<template>
  <div class="two-column-page two-column-page--wide">
    <div class="page-stack">
      <ArticleEditor />
      <ArticleDetail />
    </div>
    <ArticleList />
  </div>
</template>
