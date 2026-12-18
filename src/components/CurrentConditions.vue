<script setup>
import { computed } from 'vue'
import { wmo, deg, clock, compassPoint } from '../lib/weather.js'

const props = defineProps({
  current: { type: Object, default: null },
  daily: { type: Object, default: null },
  unit: { type: String, required: true },
  status: { type: String, default: 'Loading current conditions…' },
})

const cond = computed(() => props.current && wmo(props.current.weather_code, props.current.is_day))
</script>

<template>
  <section class="now" aria-live="polite">
    <template v-if="current && daily">
      <div>
        <div class="temp">{{ deg(current.temperature_2m, unit) }}{{ unit }}</div>
        <div class="cond">{{ cond.icon }} {{ cond.text }}</div>
        <div class="feels">
          Feels like {{ deg(current.apparent_temperature, unit) }} ·
          High {{ deg(daily.temperature_2m_max[0], unit) }} / Low {{ deg(daily.temperature_2m_min[0], unit) }}
        </div>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="label">Wind</div>
          <div class="value" :title="`Gusts to ${Math.round(current.wind_gusts_10m)} mph`">
            <span class="compass" :style="{ transform: `rotate(${current.wind_direction_10m + 180}deg)` }">↑</span>
            {{ compassPoint(current.wind_direction_10m) }} {{ Math.round(current.wind_speed_10m) }} mph
          </div>
        </div>
        <div class="stat"><div class="label">Humidity</div><div class="value">{{ current.relative_humidity_2m }}%</div></div>
        <div class="stat"><div class="label">Sunrise</div><div class="value">{{ clock(daily.sunrise[0]) }}</div></div>
        <div class="stat"><div class="label">Sunset</div><div class="value">{{ clock(daily.sunset[0]) }}</div></div>
        <div class="stat"><div class="label">Pressure</div><div class="value">{{ (current.pressure_msl * 0.02953).toFixed(2) }} inHg</div></div>
        <div class="stat"><div class="label">UV index</div><div class="value">{{ daily.uv_index_max[0].toFixed(1) }}</div></div>
      </div>
    </template>
    <template v-else>
      <div>
        <div class="temp">--</div>
        <div class="cond">{{ status }}</div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.now {
  background: var(--surface); border: 1px solid var(--line); border-radius: 10px;
  padding: 24px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px;
}
.temp { font: 300 5.5rem/1 var(--font-display); font-variant-numeric: tabular-nums; }
.cond { font-size: 1.25rem; font-weight: 500; margin-top: 8px; }
.feels { color: var(--muted); }
.stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; align-content: center; }
.label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
.value { font: 500 1.15rem var(--font-mono); font-variant-numeric: tabular-nums; }
.compass { display: inline-block; transition: transform .4s; color: var(--accent); }

@media (max-width: 600px) {
  .now { grid-template-columns: 1fr; }
  .temp { font-size: 4.5rem; }
}
@media (prefers-reduced-motion: reduce) { .compass { transition: none; } }
</style>
