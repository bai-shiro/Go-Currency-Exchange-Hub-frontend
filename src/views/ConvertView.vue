<script setup lang="ts">
import AuthPanel from '../components/AuthPanel.vue'
import LiveRateCards from '../components/LiveRateCards.vue'
import RateConverter from '../components/RateConverter.vue'
</script>

<template>
  <div class="two-column-page">
    <div class="page-stack">
      <RateConverter />
      <LiveRateCards />
    </div>
    <AuthPanel />
  </div>
</template>
