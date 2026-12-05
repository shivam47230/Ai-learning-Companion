import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { CONCEPT_CARD, PRACTICE_PROBLEM } from '../data/binarySearchData'

const PRESETS = [
  {
    id: 'core',
    label: 'Core Problem (Target 31)',
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
  },
  {
    id: 'absent',
    label: 'Absent Target Extension (Target 20)',
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 20,
  },
  {
    id: 'left-edge',
    label: 'Left Boundary (Target 2)',
    array: [2, 5, 9, 14, 18, 21, 27],
    target: 2,
  },
  {
    id: 'single',
    label: 'Single Element (Target 8)',
    array: [8],
    target: 8,
  },
]

function generateSteps(arr, target) {
  const steps = []
  let low = 0
  let high = arr.length - 1
  let iteration = 0

  if (arr.length === 0) {
    steps.push({
      iteration: 0,
      low: 0,
      high: -1,
      mid: null,
      midVal: null,
      decision: 'Array is empty (low = 0 > high = -1). Return -1 immediately.',
      status: 'not_found',
    })
    return steps
  }

  while (low <= high) {
    iteration += 1
    const mid = Math.floor((low + high) / 2)
    const val = arr[mid]

    if (val === target) {
      steps.push({
        iteration,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] == ${target}. Match found at index ${mid}! (${iteration} middle element${iteration === 1 ? '' : 's'} inspected)`,
        status: 'found',
      })
      return steps
    } else if (val < target) {
      steps.push({
        iteration,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] = ${val} < ${target} → discard left half, update low = mid + 1 = ${mid + 1}`,
        status: 'right',
      })
      low = mid + 1
    } else {
      steps.push({
        iteration,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] = ${val} > ${target} → discard right half, update high = mid - 1 = ${mid - 1}`,
        status: 'left',
      })
      high = mid - 1
    }
  }

  steps.push({
    iteration: iteration + 1,
    low,
    high,
    mid: null,
    midVal: null,
    decision: `Loop ends because low (${low}) > high (${high}). Target ${target} is absent → return -1.`,
    status: 'not_found',
  })

  return steps
}

function parseArrayAndTarget(arrayInput, targetInput) {
  const rawItems = arrayInput
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
  const nums = rawItems.map(Number)
  const hasNaN = nums.some((n) => !Number.isFinite(n) || !Number.isInteger(n))
  if (hasNaN) {
    return { valid: false, error: 'Enter comma-separated integers only.', array: [], target: 0 }
  }
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] <= nums[i - 1]) {
      return {
        valid: false,
        error: 'Concept Card requires a strictly ascending array with distinct elements.',
        array: [],
        target: 0,
      }
    }
  }
  const targetNum = Number(targetInput.trim())
  if (targetInput.trim() === '' || !Number.isFinite(targetNum) || !Number.isInteger(targetNum)) {
    return { valid: false, error: 'Enter a valid integer target.', array: [], target: 0 }
  }
  return { valid: true, error: null, array: nums, target: targetNum }
}

export default function ConceptReferenceView({ onPracticeInTutor }) {
  const [arrayInput, setArrayInput] = useState(PRACTICE_PROBLEM.array.join(', '))
  const [targetInput, setTargetInput] = useState(String(PRACTICE_PROBLEM.target))
  const [stepIdx, setStepIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const parsed = useMemo(() => parseArrayAndTarget(arrayInput, targetInput), [arrayInput, targetInput])

  const steps = useMemo(() => {
    if (!parsed.valid) return []
    return generateSteps(parsed.array, parsed.target)
  }, [parsed])

  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1))
  const currentStep = steps[safeStepIdx] || null

  useEffect(() => {
    if (!isPlaying) return
    const timer = setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(prev + 1, steps.length - 1)
        if (next >= steps.length - 1) {
          setIsPlaying(false)
        }
        return next
      })
    }, 1100)
    return () => clearTimeout(timer)
  }, [isPlaying, safeStepIdx, steps.length])

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false)
      return
    }
    if (safeStepIdx >= steps.length - 1) {
      setStepIdx(0)
    }
    setIsPlaying(true)
  }

  const applyPreset = (preset) => {
    setIsPlaying(false)
    setArrayInput(preset.array.join(', '))
    setTargetInput(String(preset.target))
    setStepIdx(0)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            <BookOpen className="h-3.5 w-3.5" />
            Concept Card Source of Truth
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Binary Search Reference &amp; Visualizer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Step through midpoint calculations and pointer narrowing on any sorted distinct integer array.
          </p>
        </div>
        <button
          type="button"
          onClick={onPracticeInTutor}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          <Sparkles className="h-4 w-4" />
          Back to Socratic Tutor
        </button>
      </div>

      {/* Interactive Array Visualizer */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Interactive Array Visualizer
          </h2>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Sorted Distinct Array (comma-separated)
            </label>
            <input
              type="text"
              value={arrayInput}
              onChange={(e) => {
                setIsPlaying(false)
                setArrayInput(e.target.value)
                setStepIdx(0)
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Target Value
            </label>
            <input
              type="text"
              value={targetInput}
              onChange={(e) => {
                setIsPlaying(false)
                setTargetInput(e.target.value)
                setStepIdx(0)
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {!parsed.valid ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {parsed.error}
          </div>
        ) : (
          <>
            {/* Array Boxes */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {parsed.array.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-3 font-mono text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  [ ] (Empty array)
                </div>
              ) : (
                parsed.array.map((val, idx) => {
                  const isLow = currentStep && currentStep.low === idx
                  const isHigh = currentStep && currentStep.high === idx
                  const isMid = currentStep && currentStep.mid === idx
                  const inRange =
                    currentStep &&
                    currentStep.status !== 'not_found' &&
                    idx >= currentStep.low &&
                    idx <= currentStep.high
                  const isFound = currentStep && currentStep.status === 'found' && isMid

                  return (
                    <motion.div
                      key={`${idx}-${val}`}
                      layout
                      className={`flex min-w-[3.4rem] flex-col items-center rounded-xl border px-3 py-2.5 transition-all ${
                        isFound
                          ? 'border-emerald-500 bg-emerald-50 shadow-sm ring-2 ring-emerald-500/25 dark:border-emerald-400 dark:bg-emerald-500/15'
                          : isMid
                            ? 'border-indigo-500 bg-indigo-50 shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                            : inRange
                              ? 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800/90'
                              : 'border-slate-200/80 bg-slate-100/70 opacity-45 dark:border-slate-800 dark:bg-slate-900/50'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        idx {idx}
                      </span>
                      <span className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-slate-50">
                        {val}
                      </span>
                      <div className="mt-1.5 flex min-h-[1.15rem] flex-wrap justify-center gap-1">
                        {isLow && (
                          <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                            L
                          </span>
                        )}
                        {isMid && (
                          <span className="rounded bg-indigo-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-indigo-500">
                            M
                          </span>
                        )}
                        {isHigh && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            H
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>

            {/* Step Info & Controls */}
            {currentStep && (
              <div className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/80">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Step {safeStepIdx + 1} / {steps.length}
                    </span>
                    <span className="font-mono text-sky-600 dark:text-sky-400">
                      low = {currentStep.low}
                    </span>
                    {currentStep.mid !== null && (
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        mid = {currentStep.mid} (val: {currentStep.midVal})
                      </span>
                    )}
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      high = {currentStep.high}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {currentStep.decision}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      setStepIdx((prev) => Math.max(0, prev - 1))
                    }}
                    disabled={safeStepIdx === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1))
                    }}
                    disabled={safeStepIdx >= steps.length - 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      setStepIdx(0)
                    }}
                    title="Reset trace"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Concept Card Notes Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Algorithm Rules (Concept Card)
          </h3>
          <div className="mt-3 space-y-2.5">
            {CONCEPT_CARD.rules.map((rule) => (
              <div
                key={rule.label}
                className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {rule.label}
                </span>
                <code className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {rule.code}
                </code>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Preconditions
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {CONCEPT_CARD.prerequisites.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Complexity Guarantees
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Time Complexity
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {CONCEPT_CARD.complexity.time}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Halves search space each step
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Iterative Space
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {CONCEPT_CARD.complexity.iterativeSpace}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Uses only low, high, mid pointers
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
