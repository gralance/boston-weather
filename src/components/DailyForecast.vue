<script setup>
import { computed } from 'vue'
import { wmo, deg } from '../lib/weather.js'

const props = defineProps({
  daily: { type: Object, required: true },
  unit: { type: String, required: true },
})

const days = computed(() => {
  const d = props.daily
  const lo = Math.min(...d.temperature_2m_min), hi = Math.max(...d.temperature_2m_max), span = hi - lo || 1
  return d.time.map((t, i) => ({
    t,
    name: i === 0 ? 'Today' : new Date(t + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
    w: wmo(d.weather_code[i]),
    rain: d.precipitation_probability_max[i] ?? 0,
    min: d.temperature_2m_min[i],
    max: d.temperature_2m_max[i],
    left: ((d.temperature_2m_min[i] - lo) / span) * 100,
    width: Math.max(((d.temperature_2m_max[i] - d.temperature_2m_min[i]) / span) * 100, 3),
  }))
})
</script>

<template>
  <section>
    <h2>7-day forecast</h2>
    <div class="days">
      <div v-for="d in days" :key="d.t" class="day">
        <div class="name">{{ d.name }}</div>
        <div class="icon" aria-hidden="true">{{ d.w.icon }}</div>
        <div class="desc">{{ d.w.text }}</div>
        <div class="rain" title="Chance of precipitation">{{ d.rain }}%</div>
        <div class="range">
          <span>{{ deg(d.min, unit) }}</span>
          <div class="bar"><span :style="{ left: d.left + '%', width: d.width + '%' }"></span></div>
          <span>{{ deg(d.max, unit) }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.days { display: grid; border-top: 1px solid var(--line); }
.day {
  display: grid; grid-template-columns: 5.5rem 2rem minmax(0, 1fr) 3.5rem minmax(80px, 2fr);
  align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}
.name { font-weight: 600; }
.desc { color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rain { font: 0.85rem var(--font-mono); color: var(--accent); text-align: right; }
.range { display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 0.9rem; }
.bar { flex: 1; height: 6px; background: var(--line); border-radius: 3px; position: relative; }
.bar span { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(90deg, var(--accent), var(--warm)); }
.icon { font-size: 1.3rem; text-align: center; }

@media (max-width: 600px) {
  .day { grid-template-columns: 4rem 1.6rem minmax(0, 1fr) 3rem; }
  .desc { display: none; }
  .range { grid-column: 1 / -1; }
}
</style>
