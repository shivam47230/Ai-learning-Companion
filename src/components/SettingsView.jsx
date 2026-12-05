import React, { useState } from 'react'
import { AlertTriangle, Check, Moon, Settings as SettingsIcon, Sun, Trash2, Type } from 'lucide-react'

const FONT_OPTIONS = [
  { id: 'sm', label: 'Compact', desc: 'Denser workspace for side-by-side tracing' },
  { id: 'md', label: 'Default', desc: 'Balanced SaaS reading comfort' },
  { id: 'lg', label: 'Large', desc: 'Larger typography for accessibility' },
]

export default function SettingsView({
  theme,
  onSetTheme,
  fontSize,
  onSetFontSize,
  onClearLocalData,
  runsCount,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [clearedBanner, setClearedBanner] = useState(false)

  const handleConfirmClear = () => {
    onClearLocalData()
    setConfirmOpen(false)
    setClearedBanner(true)
    setTimeout(() => setClearedBanner(false), 3000)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
          <SettingsIcon className="h-3.5 w-3.5" />
          Workspace Preferences
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize appearance, typography scale, and local browser session storage.
        </p>
      </div>

      {/* Theme Selection */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Color Theme</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Persisted automatically in <code className="font-mono">localStorage</code>.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
              theme === 'light'
                ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:bg-indigo-500/15'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-indigo-600">
                <Sun className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Light Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Crisp white &amp; slate surface
                </p>
              </div>
            </div>
            {theme === 'light' && <Check className="h-4.5 w-4.5 text-indigo-600" />}
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
              theme === 'dark'
                ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:bg-indigo-500/15'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-amber-400">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Dark Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Deep charcoal &amp; high-contrast navy
                </p>
              </div>
            </div>
            {theme === 'dark' && <Check className="h-4.5 w-4.5 text-indigo-400" />}
          </button>
        </div>
      </section>

      {/* Font Size Toggle */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center gap-2">
          <Type className="h-4.5 w-4.5 text-indigo-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Interface Font Size
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {FONT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSetFontSize(opt.id)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                fontSize === opt.id
                  ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:bg-indigo-500/15'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
                {fontSize === opt.id && (
                  <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Clear Local Data */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 dark:border-rose-500/25 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Clear Local Data
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Remove all {runsCount} stored Socratic run record{runsCount === 1 ? '' : 's'} and Code Lab test metrics from this browser.
            </p>
          </div>
          {!confirmOpen && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
            >
              <Trash2 className="h-4 w-4" />
              Clear Local Data
            </button>
          )}
        </div>

        {confirmOpen && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="flex items-center gap-2.5 text-sm text-rose-800 dark:text-rose-200">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>Are you sure? This permanently erases your local run history and Code Lab metrics.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}

        {clearedBanner && (
          <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Check className="h-4 w-4" />
            Local analytics and Code Lab metrics cleared.
          </div>
        )}
      </section>
    </div>
  )
}
