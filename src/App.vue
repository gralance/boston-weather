<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { CITIES, fetchForecast, localDateTime } from './lib/weather.js'
import { useNow } from './composables/useNow.js'
import CityTabs from './components/CityTabs.vue'
import CurrentConditions from './components/CurrentConditions.vue'
import HourlyChart from './components/HourlyChart.vue'
import DailyForecast from './components/DailyForecast.vue'

const STALE_MS = 10 * 60 * 1000

function stored(key, fallback, valid) {
  try { const v = localStorage.getItem(key); return valid(v) ? v : fallback } catch { return fallback }
}
function store(key, value) {
  try { localStorage.setItem(key, value) } catch {}
}

const city = ref(stored('bw-city', 'boston', v => v in CITIES))
const unit = ref(stored('bw-unit', 'C', v => v === 'C' || v === 'F'))
const theme = ref(stored('bw-theme', 'light', v => v === 'light' || v === 'dark'))
const cache = reactive({})  // city key -> { data, fetchedAt }
const errors = reactive({}) // city key -> message
const now = useNow()

const info = computed(() => CITIES[city.value])
const data = computed(() => cache[city.value]?.data ?? null)
const coords = computed(() => {
  const { lat, lon, tz } = info.value
  const local = localDateTime(now.value, tz, { zoneName: true })
  return `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'} · Local time ${local}`
})
const updated = computed(() => {
  const hit = cache[city.value]
  return hit ? `Updated ${new Date(hit.fetchedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : 'Fetching data…'
})

async function load(force = false) {
  const key = city.value, hit = cache[key]
  if (hit && !force && Date.now() - hit.fetchedAt < STALE_MS) return
  try {
    cache[key] = { data: await fetchForecast(CITIES[key]), fetchedAt: Date.now() }
    delete errors[key]
  } catch (e) {
    errors[key] = `Couldn't reach the weather service (${e.message}). Check your connection; it will retry in 10 minutes.`
  }
}

watch(city, v => { store('bw-city', v); load() })
watch(unit, v => store('bw-unit', v))
watch(theme, v => { document.documentElement.dataset.theme = v; store('bw-theme', v) }, { immediate: true })

let refresh
onMounted(() => { load(); refresh = setInterval(() => load(true), STALE_MS) })
onBeforeUnmount(() => clearInterval(refresh))
</script>

<template>
  <div class="wrap">
    <CityTabs v-model="city" :now="now" />

    <header>
      <div>
        <h1>{{ info.name }}</h1>
        <div class="coords">{{ coords }}</div>
      </div>
      <div class="controls">
        <div class="unit-toggle" role="group" aria-label="Color theme">
          <button v-for="t in ['light', 'dark']" :key="t" :aria-pressed="theme === t" @click="theme = t">{{ t === 'light' ? 'Light' : 'Dark' }}</button>
        </div>
        <div class="unit-toggle" role="group" aria-label="Temperature unit">
          <button v-for="u in ['C', 'F']" :key="u" :aria-pressed="unit === u" @click="unit = u">°{{ u }}</button>
        </div>
      </div>
    </header>

    <CurrentConditions
      :current="data?.current"
      :daily="data?.daily"
      :unit="unit"
      :status="errors[city] ? 'Weather data unavailable' : 'Loading current conditions…'"
    />
    <template v-if="data">
      <HourlyChart :hourly="data.hourly" :current-time="data.current.time" :unit="unit" />
      <DailyForecast :daily="data.daily" :unit="unit" />
    </template>

    <footer>
      <span v-if="errors[city]" class="error">{{ errors[city] }}</span>
      <span v-else>{{ updated }}</span>
      <span>Data: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · refreshes every 10 min</span>
    </footer>
  </div>
</template>

<style scoped>
.wrap { max-width: 920px; margin: 0 auto; display: grid; gap: 28px; }
header { display: flex; justify-content: space-between; align-items: end; flex-wrap: wrap; gap: 12px; }
h1 { font: 600 2rem/1.1 var(--font-display); margin: 0; text-wrap: balance; }
.coords { font: 0.8rem var(--font-mono); color: var(--muted); letter-spacing: 0.02em; }
.controls { display: flex; gap: 8px; flex-wrap: wrap; }
.unit-toggle { display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
.unit-toggle button {
  font: 500 0.85rem var(--font-body); padding: 6px 12px; border: 0; cursor: pointer;
  background: transparent; color: var(--muted);
}
.unit-toggle button[aria-pressed="true"] { background: var(--accent); color: var(--bg); }
footer { font-size: 0.8rem; color: var(--muted); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
footer a { color: var(--accent); }
.error { color: var(--warm); }
</style>
