<script setup lang="ts">
import AuthPanel from '../components/AuthPanel.vue'
import ArticleEditor from '../components/ArticleEditor.vue'
import ArticleList from '../components/ArticleList.vue'
import LiveRateCards from '../components/LiveRateCards.vue'
import RateConverter from '../components/RateConverter.vue'
import RateHistory from '../components/RateHistory.vue'
</script>

<template>
  <div class="dashboard-layout">
    <RateConverter class="dashboard-converter" />
    <LiveRateCards class="dashboard-live" />
    <RateHistory class="dashboard-history" compact />
    <AuthPanel class="dashboard-auth" />
    <ArticleList class="dashboard-articles" compact />
    <ArticleEditor class="dashboard-editor" />
  </div>
</template>
