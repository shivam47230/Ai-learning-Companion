import React, { useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  MessageSquareCode,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react'
import {
  CODE_LAB_SNIPPETS,
  OFFICIAL_TEST_CASES,
  STARTER_JS_CODE,
} from '../data/binarySearchData'

function checkJsSyntax(code) {
  try {
    // Parse only; does not execute user code
    new Function(code)
    return { valid: true, error: null, line: null }
  } catch (err) {
    let line = null
    const stack = String(err?.stack || '')
    const match = stack.match(/<anonymous>:(\d+):(\d+)/) || stack.match(/:(\d+):(\d+)/)
    if (match) {
      // new Function wraps body with 2 leading lines in V8 ("function anonymous(\n) {\n")
      const rawLine = Number(match[1])
      if (Number.isFinite(rawLine)) {
        line = Math.max(1, rawLine - 2)
      }
    }
    if (line === null) {
      // Fallback: find the earliest prefix that fails to parse when balanced or last line
      const lines = code.split('\n')
      line = lines.length
    }
    return {
      valid: false,
      error: `${err.name || 'SyntaxError'}: ${err.message || 'Invalid JavaScript syntax'}`,
      line,
    }
  }
}

function runTestsInWorker(userCode, testCases, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const workerScript = `
      self.onmessage = function(e) {
        const { code, cases } = e.data;
        try {
          const factory = new Function(code + '\\n; return typeof binarySearch === "function" ? binarySearch : null;');
          const fn = factory();
          if (typeof fn !== 'function') {
            self.postMessage({
              ok: false,
              error: 'Define a function named binarySearch(array, target).'
            });
            return;
          }
          const results = cases.map((tc) => {
            const t0 = performance.now();
            try {
              const actual = fn([...tc.array], tc.target);
              const elapsed = +(performance.now() - t0).toFixed(2);
              return {
                id: tc.id,
                passed: actual === tc.expected,
                actual,
                expected: tc.expected,
                elapsedMs: elapsed,
                error: null
              };
            } catch (runtimeErr) {
              return {
                id: tc.id,
                passed: false,
                actual: null,
                expected: tc.expected,
                elapsedMs: +(performance.now() - t0).toFixed(2),
                error: runtimeErr && runtimeErr.message ? runtimeErr.message : String(runtimeErr)
              };
            }
          });
          self.postMessage({ ok: true, results });
        } catch (err) {
          self.postMessage({
            ok: false,
            error: (err && err.name ? err.name + ': ' : '') + (err && err.message ? err.message : String(err))
          });
        }
      };
    `

    const blob = new Blob([workerScript], { type: 'application/javascript' })
    const workerUrl = URL.createObjectURL(blob)
    const worker = new Worker(workerUrl)
    let settled = false

    const cleanup = () => {
      worker.terminate()
      URL.revokeObjectURL(workerUrl)
    }

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        ok: false,
        timedOut: true,
        error:
          'Execution timed out after 1.5s (possible infinite loop—check while (low <= high), low = mid + 1, and high = mid - 1).',
        results: [],
      })
    }, timeoutMs)

    worker.onmessage = (event) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      cleanup()
      resolve({ ...event.data, timedOut: false })
    }

    worker.onerror = (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      cleanup()
      resolve({
        ok: false,
        timedOut: false,
        error: err?.message || 'Worker execution error',
        results: [],
      })
    }

    worker.postMessage({ code: userCode, cases: testCases })
  })
}

export default function CodeSyntaxLabView({ onAskTutorAboutBug, onRecordCodeLabRun }) {
  const [selectedLang, setSelectedLang] = useState('python')
  const filteredSnippets = useMemo(
    () => CODE_LAB_SNIPPETS.filter((s) => s.language === selectedLang),
    [selectedLang],
  )
  const [selectedSnippetId, setSelectedSnippetId] = useState(CODE_LAB_SNIPPETS[0].id)
  const [showFixed, setShowFixed] = useState(false)

  const activeSnippet = useMemo(
    () =>
      filteredSnippets.find((s) => s.id === selectedSnippetId) ||
      filteredSnippets[0] ||
      CODE_LAB_SNIPPETS[0],
    [filteredSnippets, selectedSnippetId],
  )

  // Sandboxed JS Editor state
  const [editorCode, setEditorCode] = useState(STARTER_JS_CODE)
  const [isRunningTests, setIsRunningTests] = useState(false)
  const [testRunOutput, setTestRunOutput] = useState(null)
  const editorRef = useRef(null)

  const syntaxCheck = useMemo(() => checkJsSyntax(editorCode), [editorCode])

  const handleSelectLang = (lang) => {
    setSelectedLang(lang)
    const firstForLang = CODE_LAB_SNIPPETS.find((s) => s.language === lang)
    if (firstForLang) {
      setSelectedSnippetId(firstForLang.id)
    }
    setShowFixed(false)
  }

  const displayedSnippetLines = useMemo(() => {
    const src = showFixed ? activeSnippet.fixedCode : activeSnippet.buggyCode
    return src.split('\n')
  }, [activeSnippet, showFixed])

  const editorLineCount = useMemo(() => editorCode.split('\n').length, [editorCode])

  const handleRunTests = async () => {
    if (!syntaxCheck.valid) {
      setTestRunOutput({
        ok: false,
        timedOut: false,
        error: `Cannot run tests until syntax error is fixed (${syntaxCheck.error} near line ${syntaxCheck.line}).`,
        results: [],
      })
      return
    }
    setIsRunningTests(true)
    const outcome = await runTestsInWorker(editorCode, OFFICIAL_TEST_CASES, 1500)
    setTestRunOutput(outcome)
    setIsRunningTests(false)

    if (outcome.ok && Array.isArray(outcome.results)) {
      const passedCount = outcome.results.filter((r) => r.passed).length
      onRecordCodeLabRun(passedCount)
    } else {
      onRecordCodeLabRun(0)
    }
  }

  const loadBuggyLoopExample = () => {
    setEditorCode(`function binarySearch(array, target) {
  let low = 0;
  let high = array.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (array[mid] === target) {
      return mid;
    } else if (array[mid] < target) {
      low = mid + 1;
    } else {
      // Boundary bug: fails to exclude mid, causing an infinite loop!
      high = mid;
    }
  }

  return -1;
}`)
    setTestRunOutput(null)
  }

  const passedCount =
    testRunOutput?.ok && Array.isArray(testRunOutput.results)
      ? testRunOutput.results.filter((r) => r.passed).length
      : null

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Code2 className="h-3.5 w-3.5" />
            Binary Search Code &amp; Syntax Lab
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Syntax Inspector &amp; Sandboxed Test Runner
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inspect real Python/Java syntax and boundary bugs, or test your JavaScript Binary Search inside a 1.5s isolated Web Worker.
          </p>
        </div>
      </div>

      {/* SECTION 1: Python & Java Syntax & Bug Inspector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
              <Bug className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Python &amp; Java Syntax &amp; Bug Inspector
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Diagnose syntax errors, float indexing, and off-by-one infinite loop bounds.
              </p>
            </div>
          </div>

          {/* Language Switch */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
            {['python', 'java'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleSelectLang(lang)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  selectedLang === lang
                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Snippet Selector Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {filteredSnippets.map((snippet) => {
            const active = snippet.id === activeSnippet.id
            return (
              <button
                key={snippet.id}
                type="button"
                onClick={() => {
                  setSelectedSnippetId(snippet.id)
                  setShowFixed(false)
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500/50 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {snippet.title}
              </button>
            )
          })}
        </div>

        {/* Code + Compiler Diagnostics Grid */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Code Viewer */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 lg:col-span-7 dark:border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-slate-300">
                  {activeSnippet.language === 'python' ? 'binary_search.py' : 'BinarySearch.java'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    showFixed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {showFixed ? 'Fixed Implementation' : activeSnippet.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowFixed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700"
              >
                {showFixed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                    Show Buggy Code
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    Show Fixed Code
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto py-3 font-mono text-xs leading-6">
              {displayedSnippetLines.map((lineText, index) => {
                const lineNum = index + 1
                const isErrorLine = !showFixed && activeSnippet.errorLines.includes(lineNum)
                return (
                  <div
                    key={lineNum}
                    className={`flex px-3 ${
                      isErrorLine
                        ? 'border-l-4 border-rose-500 bg-rose-500/20 text-rose-100'
                        : 'border-l-4 border-transparent hover:bg-slate-900/70'
                    }`}
                  >
                    <span
                      className={`mr-4 w-6 shrink-0 text-right select-none ${
                        isErrorLine ? 'font-bold text-rose-300' : 'text-slate-500'
                      }`}
                    >
                      {lineNum}
                    </span>
                    <pre className="whitespace-pre">{lineText || ' '}</pre>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Compiler Output & Explanation */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 dark:border-rose-500/30 dark:bg-rose-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  <Terminal className="h-4 w-4" />
                  Compiler / Interpreter Diagnostic
                </div>
                <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-rose-800 dark:text-rose-200">
                  {activeSnippet.errorMessage}
                </pre>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Why This Violates the Concept Card
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeSnippet.explanation}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAskTutorAboutBug(activeSnippet)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <MessageSquareCode className="h-4 w-4" />
              Ask AI Tutor About This Bug
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Interactive Sandboxed JS Code Editor & Test Runner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Sandboxed Binary Search Editor &amp; Test Runner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Runs safely inside an isolated browser Web Worker with a 1.5s infinite-loop timeout.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadBuggyLoopExample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Bug className="h-3.5 w-3.5" />
              Test Infinite-Loop Bug
            </button>
            <button
              type="button"
              onClick={() => {
                setEditorCode(STARTER_JS_CODE)
                setTestRunOutput(null)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Starter
            </button>
            <button
              type="button"
              onClick={handleRunTests}
              disabled={isRunningTests}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-600"
            >
              <Play className="h-3.5 w-3.5" />
              {isRunningTests ? 'Running in Worker...' : 'Run All 6 Test Cases'}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-12">
          {/* Code Editor with Live Syntax Check */}
          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-700">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3.5 py-2">
                <span className="font-mono text-xs font-semibold text-slate-300">
                  binarySearch.js
                </span>
                {syntaxCheck.valid ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Syntax Valid
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                    <AlertCircle className="h-3 w-3" />
                    Syntax Error (Line {syntaxCheck.line})
                  </span>
                )}
              </div>

              <div className="relative flex min-h-[340px] font-mono text-xs leading-6">
                <div className="w-10 shrink-0 border-r border-slate-800 bg-slate-900/60 py-3 pr-2 text-right text-slate-500 select-none">
                  {Array.from({ length: editorLineCount }, (_, i) => {
                    const lineNum = i + 1
                    const isErr = !syntaxCheck.valid && syntaxCheck.line === lineNum
                    return (
                      <div
                        key={lineNum}
                        className={isErr ? 'font-bold text-rose-400' : undefined}
                      >
                        {lineNum}
                      </div>
                    )
                  })}
                </div>
                <textarea
                  ref={editorRef}
                  value={editorCode}
                  onChange={(e) => setEditorCode(e.target.value)}
                  spellCheck={false}
                  aria-label="Binary Search JavaScript Editor"
                  className="min-h-[340px] w-full resize-y bg-transparent p-3 font-mono text-xs leading-6 text-slate-100 outline-none"
                />
              </div>
            </div>

            {!syntaxCheck.valid && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                Line {syntaxCheck.line}: {syntaxCheck.error}
              </div>
            )}
          </div>

          {/* 6 Official Concept Card Test Cases */}
          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                6 Official Concept Card Test Cases
              </h3>
              {passedCount !== null && (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                    passedCount === 6
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  }`}
                >
                  {passedCount} / 6 Passed
                </span>
              )}
            </div>

            {testRunOutput && !testRunOutput.ok && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {testRunOutput.error}
              </div>
            )}

            <div className="space-y-2">
              {OFFICIAL_TEST_CASES.map((tc) => {
                const res = testRunOutput?.results?.find((r) => r.id === tc.id)
                return (
                  <div
                    key={tc.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition-colors ${
                      res
                        ? res.passed
                          ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                          : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/10'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                          #{tc.id} ([{tc.array.join(', ')}], {tc.target})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{tc.note}</p>
                    </div>

                    <div className="flex items-center gap-2.5 font-mono">
                      <span className="text-slate-600 dark:text-slate-300">
                        Expected: <strong>{tc.expected}</strong>
                      </span>
                      {res ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-700 dark:text-slate-200">
                            Actual: <strong>{res.error ? 'ERR' : String(res.actual)}</strong>
                          </span>
                          {res.passed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <CheckCircle2 className="h-3 w-3" />
                              PASS
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <XCircle className="h-3 w-3" />
                              FAIL
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
