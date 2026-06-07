<script setup lang="ts">
import AuthPanel from '../components/AuthPanel.vue'
import RateCreateForm from '../components/RateCreateForm.vue'
import RateHistory from '../components/RateHistory.vue'
</script>

<template>
  <div class="two-column-page two-column-page--wide">
    <div class="page-stack">
      <RateCreateForm />
      <RateHistory />
    </div>
    <AuthPanel />
  </div>
</template>
