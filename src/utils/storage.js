const THEME_KEY = 'alc-theme'
const FONT_SIZE_KEY = 'alc-font-size'
const RUNS_KEY = 'alc-runs'
const CODELAB_STATS_KEY = 'alc-codelab-stats'

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light'
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }
}

export function getStoredFontSize() {
  try {
    const saved = localStorage.getItem(FONT_SIZE_KEY)
    if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved
  } catch {
    // Ignore
  }
  return 'md'
}

export function saveFontSize(size) {
  try {
    localStorage.setItem(FONT_SIZE_KEY, size)
  } catch {
    // Ignore
  }
  if (typeof document !== 'undefined') {
    const scale = size === 'sm' ? '0.92' : size === 'lg' ? '1.08' : '1'
    document.documentElement.style.setProperty('--app-font-scale', scale)
  }
}

export function getStoredRuns() {
  try {
    const raw = localStorage.getItem(RUNS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function appendRunRecord(record) {
  const existing = getStoredRuns()
  const updated = [record, ...existing].slice(0, 50)
  try {
    localStorage.setItem(RUNS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore
  }
  return updated
}

export function getStoredCodeLabStats() {
  try {
    const raw = localStorage.getItem(CODELAB_STATS_KEY)
    if (!raw) {
      return {
        executions: 0,
        lastPassedCount: 0,
        bestPassedCount: 0,
        lastRunAt: null,
      }
    }
    const parsed = JSON.parse(raw)
    return {
      executions: Number(parsed?.executions) || 0,
      lastPassedCount: Number(parsed?.lastPassedCount) || 0,
      bestPassedCount: Number(parsed?.bestPassedCount) || 0,
      lastRunAt: parsed?.lastRunAt || null,
    }
  } catch {
    return {
      executions: 0,
      lastPassedCount: 0,
      bestPassedCount: 0,
      lastRunAt: null,
    }
  }
}

export function updateCodeLabStats(passedCount) {
  const current = getStoredCodeLabStats()
  const next = {
    executions: current.executions + 1,
    lastPassedCount: passedCount,
    bestPassedCount: Math.max(current.bestPassedCount, passedCount),
    lastRunAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(CODELAB_STATS_KEY, JSON.stringify(next))
  } catch {
    // Ignore
  }
  return next
}

export function clearAllLocalData() {
  try {
    localStorage.removeItem(RUNS_KEY)
    localStorage.removeItem(CODELAB_STATS_KEY)
  } catch {
    // Ignore
  }
}
