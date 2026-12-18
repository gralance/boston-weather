import { ref, onMounted, onBeforeUnmount } from 'vue'

// A reactive "current time" that ticks every `ms` milliseconds.
export function useNow(ms = 30_000) {
  const now = ref(new Date())
  let id
  onMounted(() => { id = setInterval(() => (now.value = new Date()), ms) })
  onBeforeUnmount(() => clearInterval(id))
  return now
}
