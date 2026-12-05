import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  BookMarked,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
  Target,
} from 'lucide-react'
import { CONCEPT_CARD, PRACTICE_PROBLEM } from '../data/binarySearchData'
import FormattedText from './FormattedText'

const BADGE_STYLES = {
  Tutor:
    'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
  'Turn 1':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'Turn 2':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'Turn 3':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'Hint 1':
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  'Hint 2':
    'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300',
  'Clarifying Question':
    'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
  'Worked Solution':
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
}

const SUMMARY_CARD_STYLES = {
  'Demonstrated Understanding': {
    border: 'border-emerald-300/80 dark:border-emerald-500/40',
    bg: 'bg-emerald-50/70 dark:bg-emerald-500/10',
    badge: 'bg-emerald-600 text-white dark:bg-emerald-500',
  },
  Developing: {
    border: 'border-amber-300/80 dark:border-amber-500/40',
    bg: 'bg-amber-50/70 dark:bg-amber-500/10',
    badge: 'bg-amber-600 text-white dark:bg-amber-500',
  },
  'Getting Started': {
    border: 'border-indigo-300/80 dark:border-indigo-500/40',
    bg: 'bg-indigo-50/70 dark:bg-indigo-500/10',
    badge: 'bg-indigo-600 text-white dark:bg-indigo-500',
  },
}

function parseLivePointersFromInput(text) {
  const lower = String(text || '').toLowerCase()
  const lowMatch = [...lower.matchAll(/\blow\s*[:=]?\s*(\d+)\b/g)].pop()
  const midMatch = [...lower.matchAll(/\bmid\s*[:=]?\s*(\d+)\b/g)].pop()
  const highMatch = [...lower.matchAll(/\bhigh\s*[:=]?\s*(\d+)\b/g)].pop()

  const validIdx = (raw) => {
    if (raw === undefined) return null
    const n = Number(raw)
    return Number.isInteger(n) && n >= 0 && n < PRACTICE_PROBLEM.array.length ? n : null
  }

  const low = validIdx(lowMatch?.[1])
  const mid = validIdx(midMatch?.[1])
  const high = validIdx(highMatch?.[1])

  if (low === null && mid === null && high === null) return null
  return { low, mid, high }
}

const CHECKPOINT_PROMPTS = [
  { id: 1, label: 'Initial values of low and high', revealed: 'low = 0, high = 8' },
  {
    id: 2,
    label: 'The mid index and array[mid] in every iteration',
    revealed: 'mid=4 → 23, mid=6 → 38, mid=5 → 31',
  },
  {
    id: 3,
    label: 'How low or high changes after each comparison',
    revealed: 'low = 5 after Iter 1; high = 5 after Iter 2',
  },
  { id: 4, label: 'Final index where target 31 is found', revealed: 'Index 5' },
  { id: 5, label: 'Number of middle elements inspected', revealed: '3 elements' },
]

export default function SocraticTutorView({
  runState,
  onSendMessage,
  onShowSolution,
  onStartNewRun,
  draftInput,
  onChangeDraftInput,
}) {
  const [copiedId, setCopiedId] = useState(null)
  const [selectedTraceIdx, setSelectedTraceIdx] = useState(null)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [runState.messages.length, runState.isLoading, runState.isFinished])

  const effectiveTraceIdx = runState.isFinished ? selectedTraceIdx : null

  const liveInputPointers = useMemo(() => parseLivePointersFromInput(draftInput), [draftInput])

  const displayedPointers = useMemo(() => {
    if (runState.isFinished && effectiveTraceIdx !== null) {
      const step = PRACTICE_PROBLEM.traceSteps[effectiveTraceIdx]
      if (step) return { low: step.low, mid: step.mid, high: step.high }
    }
    if (liveInputPointers) return liveInputPointers
    return runState.activePointers
  }, [runState.isFinished, runState.activePointers, effectiveTraceIdx, liveInputPointers])

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800)
    } catch {
      // Fallback copy
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopiedId(id)
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (runState.isFinished || runState.isLoading) return
    onSendMessage(draftInput)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!runState.isFinished && !runState.isLoading) {
        onSendMessage(draftInput)
      }
    }
  }

  const maxHints = runState.clarificationUsed ? 1 : 2
  const summaryStyle =
    SUMMARY_CARD_STYLES[runState.summary?.label] || SUMMARY_CARD_STYLES['Getting Started']

  return (
    <div className="mx-auto grid h-full max-w-[1440px] grid-cols-1 gap-5 p-4 lg:grid-cols-12 lg:p-6">
      {/* LEFT PANEL: Always-Visible Practice Problem & Concept Card */}
      <aside className="flex flex-col gap-4 lg:col-span-5 xl:col-span-5">
        {/* Practice Problem Card */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Target className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Practice Problem
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Trace Binary Search step by step
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              Target: <span className="font-mono text-sm font-bold">{PRACTICE_PROBLEM.target}</span>
            </div>
          </div>

          {/* Indexed Array Visualizer */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>Sorted Array (9 elements, 0-based)</span>
              {displayedPointers ? (
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  {displayedPointers.low !== null ? `L=${displayedPointers.low} ` : ''}
                  {displayedPointers.mid !== null ? `M=${displayedPointers.mid} ` : ''}
                  {displayedPointers.high !== null ? `H=${displayedPointers.high}` : ''}
                </span>
              ) : (
                <span>Type low=0, mid=4, high=8 to highlight</span>
              )}
            </div>

            <div className="grid grid-cols-9 gap-1.5">
              {PRACTICE_PROBLEM.array.map((value, idx) => {
                const isLow = displayedPointers?.low === idx
                const isMid = displayedPointers?.mid === idx
                const isHigh = displayedPointers?.high === idx
                const inBounds =
                  displayedPointers &&
                  displayedPointers.low !== null &&
                  displayedPointers.high !== null &&
                  idx >= displayedPointers.low &&
                  idx <= displayedPointers.high

                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center rounded-xl border px-1 py-2 text-center transition-all ${
                      isMid
                        ? 'border-indigo-500 bg-indigo-50 shadow-xs ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20'
                        : inBounds || isLow || isHigh
                          ? 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                          : displayedPointers &&
                              displayedPointers.low !== null &&
                              displayedPointers.high !== null
                            ? 'border-slate-200 bg-slate-100/70 opacity-45 dark:border-slate-800 dark:bg-slate-900/50'
                            : 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900/70'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      idx {idx}
                    </span>
                    <span className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                      {value}
                    </span>
                    <div className="mt-1 flex min-h-[1rem] flex-wrap justify-center gap-0.5">
                      {isLow && (
                        <span className="rounded bg-sky-100 px-1 font-mono text-[9px] font-bold text-sky-700 dark:bg-sky-500/25 dark:text-sky-300">
                          L
                        </span>
                      )}
                      {isMid && (
                        <span className="rounded bg-indigo-600 px-1 font-mono text-[9px] font-bold text-white dark:bg-indigo-500">
                          M
                        </span>
                      )}
                      {isHigh && (
                        <span className="rounded bg-amber-100 px-1 font-mono text-[9px] font-bold text-amber-800 dark:bg-amber-500/25 dark:text-amber-300">
                          H
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Post-completion step inspector */}
            {runState.isFinished && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Inspect Trace:
                </span>
                {PRACTICE_PROBLEM.traceSteps.map((step, i) => (
                  <button
                    key={step.iteration}
                    type="button"
                    onClick={() => setSelectedTraceIdx(i)}
                    className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                      effectiveTraceIdx === i
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    Iter {step.iteration}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 5 Required Checkpoints */}
          <div className="mt-4 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                5 Required Checkpoints
              </h3>
              <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {runState.checkpointsMet.length} / 5 verified
              </span>
            </div>
            <ul className="space-y-1.5">
              {CHECKPOINT_PROMPTS.map((cp) => {
                const isMet = runState.checkpointsMet.includes(cp.id)
                return (
                  <li
                    key={cp.id}
                    className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      isMet
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                        : 'border-slate-200/80 bg-white/80 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                        isMet
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {isMet ? <Check className="h-2.5 w-2.5" /> : cp.id}
                    </span>
                    <div className="flex-1">
                      <span>{cp.label}</span>
                      {runState.isFinished && (
                        <span className="ml-1.5 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                          ({cp.revealed})
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {/* Binary Search Concept Card (Source of Truth) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Binary Search Concept Card
              </h2>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Source of Truth
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {CONCEPT_CARD.prerequisites.map((req) => (
              <span
                key={req}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
              >
                {req}
              </span>
            ))}
          </div>

          <div className="mt-3 space-y-1.5">
            {CONCEPT_CARD.rules.map((rule) => (
              <div
                key={rule.label}
                className="flex items-baseline justify-between gap-3 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-900/70"
              >
                <span className="shrink-0 font-semibold text-slate-600 dark:text-slate-400">
                  {rule.label}
                </span>
                <code className="text-right font-mono text-[11px] text-indigo-700 dark:text-indigo-300">
                  {rule.code}
                </code>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">
              Time: <code className="font-mono font-semibold text-slate-800 dark:text-slate-200">{CONCEPT_CARD.complexity.time}</code>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Iterative Space:{' '}
              <code className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {CONCEPT_CARD.complexity.iterativeSpace}
              </code>
            </span>
          </div>
        </section>
      </aside>

      {/* RIGHT PANEL: 3-Turn Socratic Tutoring Workspace */}
      <section className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-7 xl:col-span-7 dark:border-slate-800 dark:bg-[#111827]">
        {/* Live Status Pills Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="turns-pill"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Turns Used: {runState.turn} / 3
            </span>
            <span
              data-testid="hints-pill"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Hints Used: {runState.hintsUsed} / {maxHints}
            </span>
            <span
              data-testid="clarification-pill"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-xs font-semibold text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Clarification: {runState.clarificationUsed ? 1 : 0} / 1
            </span>
          </div>

          <button
            type="button"
            onClick={onShowSolution}
            disabled={runState.isFinished || runState.isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
          >
            <Eye className="h-3.5 w-3.5" />
            Show Solution
          </button>
        </div>

        {/* Chat Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <AnimatePresence initial={false}>
            {runState.messages.map((msg) => {
              const isLearner = msg.role === 'learner'
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex flex-col ${isLearner ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl border px-4 py-3 sm:max-w-[85%] ${
                      isLearner
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-600'
                        : 'border-slate-200 bg-slate-50/90 text-slate-800 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100'
                    }`}
                  >
                    {/* Header with Role Badge & Timestamp */}
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {isLearner ? (
                          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            {msg.badge || 'You'}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              BADGE_STYLES[msg.badge] || BADGE_STYLES.Tutor
                            }`}
                          >
                            <Sparkles className="h-3 w-3" />
                            {msg.badge || 'Tutor'}
                          </span>
                        )}
                        <span
                          className={`font-mono text-[10px] ${
                            isLearner ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>

                      {!isLearner && (
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          aria-label="Copy tutor message"
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Message Body */}
                    {isLearner ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {msg.content || '(Empty message submitted)'}
                      </p>
                    ) : (
                      <FormattedText content={msg.content} />
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Typing / Evaluating Animation */}
          {runState.isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start"
            >
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <Sparkles className="h-4 w-4 animate-pulse text-indigo-500" />
                <span>Evaluating your Binary Search trace</span>
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                </span>
              </div>
            </motion.div>
          )}

          {/* End-of-Run Understanding Summary Card */}
          {runState.isFinished && runState.summary && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              data-testid="understanding-summary-card"
              className={`rounded-2xl border p-5 shadow-xs ${summaryStyle.border} ${summaryStyle.bg}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-slate-800 dark:text-slate-100" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    End-of-Run Understanding Summary
                  </span>
                </div>
                <span
                  data-testid="understanding-label"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${summaryStyle.badge}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {runState.summary.label}
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-sm text-slate-800 dark:text-slate-100">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Evidence-Based Explanation
                  </p>
                  <p className="mt-0.5 leading-relaxed">{runState.summary.explanation}</p>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-700/70 dark:bg-slate-900/70">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Next-Step Recommendation
                  </p>
                  <div className="mt-1">
                    <FormattedText content={runState.summary.nextStep} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  Run complete: {runState.turn} / 3 turns · {runState.hintsUsed} / {maxHints} hints
                </span>
                <button
                  type="button"
                  onClick={onStartNewRun}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  <RotateCcw className="h-4 w-4" />
                  Start New Run
                </button>
              </div>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900/60"
        >
          {runState.error && (
            <div className="mb-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {runState.error}
            </div>
          )}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <textarea
                rows={2}
                value={draftInput}
                onChange={(e) => onChangeDraftInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={runState.isFinished || runState.isLoading}
                placeholder={
                  runState.isFinished
                    ? 'Run complete. Click "Start New Run" to begin a fresh trace.'
                    : 'Trace low, high, mid, array[mid], updates, final index, and middle elements inspected (Enter to send)...'
                }
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 dark:disabled:bg-slate-800/60"
              />
            </div>
            <button
              type="submit"
              disabled={runState.isFinished || runState.isLoading}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
