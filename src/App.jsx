import React, { useEffect, useState } from 'react'
import { Menu, Moon, RotateCcw, Sparkles, Sun, X } from 'lucide-react'
import CodeSyntaxLabView from './components/CodeSyntaxLabView'
import ConceptReferenceView from './components/ConceptReferenceView'
import RunAnalyticsView from './components/RunAnalyticsView'
import SettingsView from './components/SettingsView'
import Sidebar from './components/Sidebar'
import SocraticTutorView from './components/SocraticTutorView'
import {
  appendRunRecord,
  clearAllLocalData,
  getStoredCodeLabStats,
  getStoredFontSize,
  getStoredRuns,
  getStoredTheme,
  saveFontSize,
  saveTheme,
  updateCodeLabStats,
} from './utils/storage'

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function createInitialRunState() {
  return {
    runId: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    turn: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    isFinished: false,
    isLoading: false,
    error: null,
    checkpointsMet: [],
    activePointers: null,
    summary: null,
    messages: [
      {
        id: 'welcome-msg',
        role: 'tutor',
        badge: 'Tutor',
        timestamp: formatTimeNow(),
        content:
          "Welcome! Let's trace **Binary Search** together—**Teach, Don't Tell** style.\n\nUsing the Concept Card on the left, trace how Binary Search locates **`31`** in `[3, 8, 12, 17, 23, 31, 38, 42, 56]`:\n- Initial `low` and `high`\n- Each `mid` index and `array[mid]` value\n- How `low` or `high` updates after each comparison\n- The final index where `31` is found and total middle elements inspected\n\nYou have **3 turns** to walk through your reasoning.",
      },
    ],
  }
}

const TAB_TITLES = {
  tutor: 'AI Socratic Tutor — Binary Search',
  codelab: 'Code & Syntax Lab',
  reference: 'Concept Reference & Visualizer',
  analytics: 'Run Analytics',
  settings: 'Settings',
}

export default function App() {
  const [activeTab, setActiveTab] = useState('tutor')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [theme, setTheme] = useState(() => getStoredTheme())
  const [fontSize, setFontSize] = useState(() => getStoredFontSize())

  const [runState, setRunState] = useState(() => createInitialRunState())
  const [draftInput, setDraftInput] = useState('')
  const [bugContextBanner, setBugContextBanner] = useState(null)

  const [runs, setRuns] = useState(() => getStoredRuns())
  const [codeLabStats, setCodeLabStats] = useState(() => getStoredCodeLabStats())

  useEffect(() => {
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    saveFontSize(fontSize)
  }, [fontSize])

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const handleStartNewRun = () => {
    setRunState(createInitialRunState())
    setDraftInput('')
    setBugContextBanner(null)
  }

  const recordCompletedRun = (data) => {
    if (!data?.isFinished || !data?.summary) return
    const nextRuns = appendRunRecord({
      id: `${runState.runId}-${Date.now()}`,
      timestamp: new Date().toISOString(),
      label: data.summary.label,
      explanation: data.summary.explanation,
      turnsUsed: data.turn,
      hintsUsed: data.hintsUsed,
      clarificationUsed: Boolean(data.clarificationUsed),
      checkpointsMet: data.checkpointsMet || [],
    })
    setRuns(nextRuns)
  }

  const handleSendMessage = async (rawText) => {
    if (runState.isFinished || runState.isLoading) return

    const learnerMsg = {
      id: `learner-${Date.now()}`,
      role: 'learner',
      badge: `Turn ${runState.turn + 1}`,
      timestamp: formatTimeNow(),
      content: rawText,
    }

    const historyForApi = runState.messages
      .filter((m) => m.id !== 'welcome-msg')
      .map((m) => ({ role: m.role, content: m.content }))

    setDraftInput('')
    setRunState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
      messages: [...prev.messages, learnerMsg],
    }))

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          message: rawText,
          state: {
            turn: runState.turn,
            hintsUsed: runState.hintsUsed,
            clarificationUsed: runState.clarificationUsed,
            isFinished: runState.isFinished,
            history: historyForApi,
          },
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to reach tutor service.')
      }

      const tutorReply = {
        id: `tutor-${Date.now()}`,
        role: 'tutor',
        badge: data.roleBadge || `Turn ${data.turn}`,
        timestamp: formatTimeNow(),
        content: data.tutorMessage,
      }

      setRunState((prev) => ({
        ...prev,
        turn: data.turn,
        hintsUsed: data.hintsUsed,
        clarificationUsed: Boolean(data.clarificationUsed),
        isFinished: Boolean(data.isFinished),
        isLoading: false,
        error: null,
        checkpointsMet: Array.from(
          new Set([...prev.checkpointsMet, ...(data.checkpointsMet || [])]),
        ).sort((a, b) => a - b),
        activePointers: data.activePointers || prev.activePointers,
        summary: data.summary || null,
        messages: [...prev.messages, tutorReply],
      }))

      recordCompletedRun(data)
    } catch (err) {
      setRunState((prev) => ({
        ...prev,
        isLoading: false,
        error: err?.message || 'Unable to contact /api/tutor. Please try again.',
      }))
    }
  }

  const handleShowSolution = async () => {
    if (runState.isFinished || runState.isLoading) return

    setRunState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }))

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'show_solution',
          state: {
            turn: runState.turn,
            hintsUsed: runState.hintsUsed,
            clarificationUsed: runState.clarificationUsed,
            isFinished: runState.isFinished,
          },
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to reveal worked solution.')
      }

      const solutionMsg = {
        id: `solution-${Date.now()}`,
        role: 'tutor',
        badge: data.roleBadge || 'Worked Solution',
        timestamp: formatTimeNow(),
        content: data.tutorMessage,
      }

      setRunState((prev) => ({
        ...prev,
        turn: data.turn,
        hintsUsed: data.hintsUsed,
        clarificationUsed: Boolean(data.clarificationUsed),
        isFinished: true,
        isLoading: false,
        error: null,
        checkpointsMet: [1, 2, 3, 4, 5],
        activePointers: data.activePointers || { low: 5, mid: 5, high: 5 },
        summary: data.summary || null,
        messages: [...prev.messages, solutionMsg],
      }))

      recordCompletedRun(data)
    } catch (err) {
      setRunState((prev) => ({
        ...prev,
        isLoading: false,
        error: err?.message || 'Unable to contact /api/tutor.',
      }))
    }
  }

  const handleAskTutorAboutBug = (snippet) => {
    setBugContextBanner({
      title: snippet.title,
      explanation: snippet.explanation,
    })
    setActiveTab('tutor')
  }

  const handleRecordCodeLabRun = (passedCount) => {
    const updated = updateCodeLabStats(passedCount)
    setCodeLabStats(updated)
  }

  const handleClearLocalData = () => {
    clearAllLocalData()
    setRuns([])
    setCodeLabStats(getStoredCodeLabStats())
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white text-slate-900 transition-colors duration-200 dark:bg-[#0B0F19] dark:text-[#F8FAFC]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onStartNewRun={handleStartNewRun}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-[#0B0F19]/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-slate-50">
                {TAB_TITLES[activeTab]}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                100% Concept-Grounded · Immediate Access · Binary Search Mastery
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                handleStartNewRun()
                setActiveTab('tutor')
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Start New Run</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'tutor' && bugContextBanner && (
            <div className="mx-auto max-w-[1440px] px-4 pt-4 lg:px-6">
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <p className="font-semibold">
                      Code Lab Bug Coach — {bugContextBanner.title}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-indigo-800 dark:text-indigo-200/90">
                      {bugContextBanner.explanation} Apply the Concept Card rules (<code className="font-mono">mid = floor((low + high) / 2)</code>, <code className="font-mono">low = mid + 1</code>, <code className="font-mono">high = mid - 1</code>) in your trace below.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBugContextBanner(null)}
                  aria-label="Dismiss bug coach note"
                  className="rounded-lg p-1 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tutor' && (
            <SocraticTutorView
              runState={runState}
              onSendMessage={handleSendMessage}
              onShowSolution={handleShowSolution}
              onStartNewRun={() => {
                handleStartNewRun()
              }}
              draftInput={draftInput}
              onChangeDraftInput={setDraftInput}
            />
          )}

          {activeTab === 'codelab' && (
            <CodeSyntaxLabView
              onAskTutorAboutBug={handleAskTutorAboutBug}
              onRecordCodeLabRun={handleRecordCodeLabRun}
            />
          )}

          {activeTab === 'reference' && (
            <ConceptReferenceView onPracticeInTutor={() => setActiveTab('tutor')} />
          )}

          {activeTab === 'analytics' && (
            <RunAnalyticsView
              runs={runs}
              codeLabStats={codeLabStats}
              onStartNewRun={() => {
                handleStartNewRun()
                setActiveTab('tutor')
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              theme={theme}
              onSetTheme={setTheme}
              fontSize={fontSize}
              onSetFontSize={setFontSize}
              onClearLocalData={handleClearLocalData}
              runsCount={runs.length}
            />
          )}
        </main>
      </div>
    </div>
  )
}
