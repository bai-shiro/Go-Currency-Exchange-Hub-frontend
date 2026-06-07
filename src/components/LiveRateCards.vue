<script setup lang="ts">
import { TrendingDown, TrendingUp } from 'lucide-vue-next'
import { useRatesStore } from '../stores/rates'

const rates = useRatesStore()

const trend = (index: number) => (index === 1 ? { icon: TrendingDown, text: '-0.18%', type: 'down' } : { icon: TrendingUp, text: '+0.35%', type: 'up' })
</script>

<template>
  <section class="rate-cards">
    <article v-for="(pair, index) in rates.latestCards" :key="`${pair.base}-${pair.quote}`" class="rate-card">
      <div class="rate-card__top">
        <span>{{ pair.base }} / {{ pair.quote }}</span>
        <small>实时</small>
      </div>
      <strong>{{ pair.rate }}</strong>
      <div class="rate-card__bottom" :class="`trend--${trend(index).type}`">
        <component :is="trend(index).icon" :size="14" />
        <span>{{ trend(index).text }}</span>
      </div>
      <div class="sparkline" aria-hidden="true">
        <span v-for="n in 8" :key="n" :style="{ height: `${18 + ((n + index * 2) % 5) * 6}px` }"></span>
      </div>
    </article>
  </section>
</template>
