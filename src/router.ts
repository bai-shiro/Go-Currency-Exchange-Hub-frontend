import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from './views/DashboardView.vue'
import ConvertView from './views/ConvertView.vue'
import RatesView from './views/RatesView.vue'
import ArticlesView from './views/ArticlesView.vue'
import ArticleDetailView from './views/ArticleDetailView.vue'
import ArticleEditorView from './views/ArticleEditorView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/convert', name: 'convert', component: ConvertView },
    { path: '/rates', name: 'rates', component: RatesView },
    { path: '/articles', name: 'articles', component: ArticlesView },
    { path: '/articles/new', name: 'article-new', component: ArticleEditorView },
    { path: '/articles/:id', name: 'article-detail', component: ArticleDetailView },
    { path: '/articles/:id/edit', name: 'article-edit', component: ArticleEditorView },
  ],
})
