<script setup>
import { CITIES, localDateTime } from '../lib/weather.js'

defineProps({ now: { type: Date, required: true } })
const city = defineModel({ type: String, required: true })

const keys = Object.keys(CITIES)
const tabs = {}

function onKey(e) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  const i = keys.indexOf(city.value)
  const next = keys[(i + (e.key === 'ArrowRight' ? 1 : keys.length - 1)) % keys.length]
  city.value = next
  tabs[next]?.focus()
}
</script>

<template>
  <nav class="tabs" role="tablist" aria-label="City" @keydown="onKey">
    <button
      v-for="(c, k) in CITIES"
      :key="k"
      :ref="el => (tabs[k] = el)"
      role="tab"
      :aria-selected="k === city"
      @click="city = k"
    >
      {{ c.tab }}
      <span class="tab-time">{{ localDateTime(now, c.tz) }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tabs {
  display: flex; gap: 4px; border-bottom: 1px solid var(--line);
  overflow-x: auto; scrollbar-width: none; margin-bottom: -12px;
}
button {
  font: 500 0.95rem var(--font-body); padding: 10px 16px; border: 0; cursor: pointer;
  background: transparent; color: var(--muted); white-space: nowrap;
  border-bottom: 2px solid transparent; margin-bottom: -1px;
  display: flex; flex-direction: column; align-items: center; gap: 1px; line-height: 1.25;
}
button:hover { color: var(--fg); }
button[aria-selected="true"] { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }
.tab-time { font: 400 0.75rem var(--font-mono); font-variant-numeric: tabular-nums; opacity: 0.85; }
</style>
