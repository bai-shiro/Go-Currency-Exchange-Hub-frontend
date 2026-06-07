import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from './views/DashboardView.vue'
import ConvertView from './views/ConvertView.vue'
import RatesView from './views/RatesView.vue'
import ArticlesView from './views/ArticlesView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/convert', name: 'convert', component: ConvertView },
    { path: '/rates', name: 'rates', component: RatesView },
    { path: '/articles', name: 'articles', component: ArticlesView },
  ],
})
