import React from 'react'
import { Award, BarChart3, CheckCircle2, Code2, Lightbulb, MessageSquare, RotateCcw } from 'lucide-react'

const LABEL_BADGE_STYLES = {
  'Demonstrated Understanding':
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  Developing:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  'Getting Started':
    'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
}

export default function RunAnalyticsView({ runs, codeLabStats, onStartNewRun }) {
  const totalRuns = runs.length
  const demonstratedCount = runs.filter((r) => r.label === 'Demonstrated Understanding').length
  const developingCount = runs.filter((r) => r.label === 'Developing').length
  const gettingStartedCount = runs.filter((r) => r.label === 'Getting Started').length

  const avgTurns =
    totalRuns > 0
      ? (runs.reduce((acc, r) => acc + (Number(r.turnsUsed) || 0), 0) / totalRuns).toFixed(1)
      : '0.0'
  const totalHints = runs.reduce((acc, r) => acc + (Number(r.hintsUsed) || 0), 0)

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            <BarChart3 className="h-3.5 w-3.5" />
            Local Browser Metrics
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Run Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Session outcomes and Code Lab progress stored locally in your browser via <code className="font-mono text-xs">localStorage</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNewRun}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          <RotateCcw className="h-4 w-4" />
          Start New Tutor Run
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Runs</span>
            <MessageSquare className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-50">
            {totalRuns}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Avg turns per run: {avgTurns} / 3
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Demonstrated</span>
            <Award className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {demonstratedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Solved with 0 hints used
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Hints Used</span>
            <Lightbulb className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-50">
            {totalHints}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Developing: {developingCount} · Getting Started: {gettingStartedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Code Lab Best</span>
            <Code2 className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-50">
            {codeLabStats.bestPassedCount} / 6
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {codeLabStats.executions} test suite run{codeLabStats.executions === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Run History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Completed Socratic Runs
        </h2>
        {runs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
            <CheckCircle2 className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              No completed tutoring runs recorded yet.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Complete a run in the AI Socratic Tutor to log your turns, hints, and understanding label here.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Understanding Label</th>
                  <th className="py-2.5 pr-4">Turns</th>
                  <th className="py-2.5 pr-4">Hints</th>
                  <th className="py-2.5 pr-4">Clarification</th>
                  <th className="py-2.5 pr-4">Evidence Summary</th>
                  <th className="py-2.5 text-right">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {runs.map((run) => (
                  <tr key={run.id} className="align-top">
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          LABEL_BADGE_STYLES[run.label] || LABEL_BADGE_STYLES['Getting Started']
                        }`}
                      >
                        {run.label}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {run.turnsUsed} / 3
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {run.hintsUsed} / {run.clarificationUsed ? 1 : 2}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {run.clarificationUsed ? '1 / 1' : '0 / 1'}
                    </td>
                    <td className="max-w-md py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                      {run.explanation}
                    </td>
                    <td className="py-3 text-right font-mono text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(run.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
