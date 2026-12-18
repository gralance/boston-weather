<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { toUnit } from '../lib/weather.js'

const props = defineProps({
  hourly: { type: Object, required: true },
  currentTime: { type: String, required: true },
  unit: { type: String, required: true },
})

const H = 190, padL = 32, padR = 16, padT = 24, padB = 44, base = H - padB
const box = ref(null)
const width = ref(600)
let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => (width.value = Math.max(e.contentRect.width, 560)))
  ro.observe(box.value)
})
onBeforeUnmount(() => ro?.disconnect())

const chart = computed(() => {
  const h = props.hourly
  const start = Math.max(0, h.time.findIndex(t => t >= props.currentTime.slice(0, 13)))
  const raw = h.time.slice(start, start + 25).map((t, i) => ({
    t, temp: toUnit(h.temperature_2m[start + i], props.unit), pop: h.precipitation_probability[start + i],
  }))
  const W = width.value
  const temps = raw.map(p => p.temp), lo = Math.min(...temps) - 2, hi = Math.max(...temps) + 2
  const step = (W - padL - padR) / (raw.length - 1)
  const pts = raw.map((p, i) => ({
    ...p,
    x: padL + i * step,
    y: padT + ((hi - p.temp) * (H - padT - padB)) / (hi - lo),
    labeled: i % 3 === 0,
    hour: i === 0 ? 'Now' : new Date(p.t).toLocaleTimeString('en-US', { hour: 'numeric' }).replace(' ', '').toLowerCase(),
  }))
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('')
  const last = pts[pts.length - 1]
  return { W, pts, line, area: `${line}L${last.x},${base}L${pts[0].x},${base}Z`, barW: step * 0.6 }
})
</script>

<template>
  <section>
    <h2>Next 24 hours</h2>
    <div ref="box" class="chart-box">
      <svg :viewBox="`0 0 ${chart.W} ${H}`" width="100%" :height="H" role="img" aria-label="Hourly temperature for the next 24 hours">
        <defs>
          <linearGradient id="temp-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--warm)" stop-opacity=".28" />
            <stop offset="1" stop-color="var(--warm)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <template v-for="p in chart.pts" :key="'bar' + p.t">
          <rect v-if="p.pop > 0" :x="p.x - chart.barW / 2" :y="base - (p.pop / 100) * 30"
                :width="chart.barW" :height="(p.pop / 100) * 30" fill="var(--accent)" opacity=".25" />
        </template>
        <path :d="chart.area" fill="url(#temp-fill)" />
        <path :d="chart.line" fill="none" stroke="var(--warm)" stroke-width="2.25" stroke-linejoin="round" />
        <line :x1="padL" :x2="chart.W - padR" :y1="base" :y2="base" stroke="var(--line)" />
        <template v-for="p in chart.pts.filter(p => p.labeled)" :key="'lbl' + p.t">
          <text :x="p.x" :y="p.y - 9" text-anchor="middle" class="t-temp">{{ p.temp }}°</text>
          <circle :cx="p.x" :cy="p.y" r="2.5" fill="var(--warm)" />
          <text :x="p.x" :y="base + 16" text-anchor="middle">{{ p.hour }}</text>
          <text :x="p.x" :y="base + 32" text-anchor="middle" class="t-rain">{{ p.pop }}%</text>
        </template>
        <text x="4" :y="base + 32">rain</text>
      </svg>
    </div>
  </section>
</template>

<style scoped>
.chart-box { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 16px; overflow-x: auto; }
svg { min-width: 560px; display: block; }
text { font-family: var(--font-mono); font-size: 11px; fill: var(--muted); }
.t-temp { fill: var(--fg); }
.t-rain { fill: var(--accent); }
</style>
