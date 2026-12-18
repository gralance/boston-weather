export const CITIES = {
  boston:  { tab: 'Boston',   name: 'Boston, Massachusetts',   lat: 42.3601, lon: -71.0589,  tz: 'America/New_York' },
  newyork: { tab: 'New York', name: 'New York, New York',      lat: 40.7128, lon: -74.0060,  tz: 'America/New_York' },
  taipei:  { tab: 'Taipei',   name: 'Taipei, Taiwan',          lat: 25.0330, lon: 121.5654,  tz: 'Asia/Taipei' },
  la:      { tab: 'LA',       name: 'Los Angeles, California', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  sanjose: { tab: 'San Jose', name: 'San Jose, California',    lat: 37.3382, lon: -121.8863, tz: 'America/Los_Angeles' },
}

const WMO = {
  0: ['Clear sky', '☀️', '🌙'], 1: ['Mainly clear', '🌤️', '🌙'], 2: ['Partly cloudy', '⛅', '☁️'], 3: ['Overcast', '☁️', '☁️'],
  45: ['Fog', '🌫️'], 48: ['Freezing fog', '🌫️'], 51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'], 61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Freezing rain', '🌧️'], 71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌧️'], 82: ['Violent showers', '⛈️'],
  85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'], 95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm, hail', '⛈️'], 99: ['Thunderstorm, hail', '⛈️'],
}

export function wmo(code, isDay = 1) {
  const w = WMO[code] || ['Unknown', '❔']
  return { text: w[0], icon: (!isDay && w[2]) || w[1] }
}

// The API returns °F; convert for display.
export const toUnit = (f, unit) => (unit === 'F' ? Math.round(f) : Math.round(((f - 32) * 5) / 9))
export const deg = (f, unit) => `${toUnit(f, unit)}°`

// API times are local to the city with no offset, so parsing and formatting in
// the browser's zone shows the city's wall-clock time.
export const clock = iso => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

// Date and time right now in a given time zone, e.g. "Fri, Oct 16 · 9:45 AM".
export function localDateTime(now, tz, { zoneName = false } = {}) {
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: tz })
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz, ...(zoneName && { timeZoneName: 'short' }) })
  return `${date} · ${time}`
}

export const compassPoint = d =>
  ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(d / 22.5) % 16]

export async function fetchForecast(city) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl' +
    '&hourly=temperature_2m,precipitation_probability,weather_code,is_day' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max' +
    `&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=${encodeURIComponent(city.tz)}&forecast_days=7`
  const r = await fetch(url)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
