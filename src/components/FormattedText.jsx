import React from 'react'

function renderInline(text, keyPrefix) {
  const tokens = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let lastIndex = 0
  let match

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index))
    }
    const raw = match[0]
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${match.index}`} className="font-semibold text-slate-900 dark:text-slate-50">
          {raw.slice(2, -2)}
        </strong>,
      )
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${match.index}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
        >
          {raw.slice(1, -1)}
        </code>,
      )
    }
    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex))
  }

  return tokens
}

export default function FormattedText({ content }) {
  if (!content) return null
  const lines = String(content).split('\n')

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) {
          return <div key={`sp-${idx}`} className="h-1" />
        }
        if (trimmed === '---') {
          return <hr key={`hr-${idx}`} className="my-2 border-slate-200 dark:border-slate-700/80" />
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/)
          return (
            <div key={`ol-${idx}`} className="flex items-start gap-2 pl-1">
              <span className="mt-0.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {numMatch[1]}
              </span>
              <span className="flex-1">{renderInline(numMatch[2], `ol-${idx}`)}</span>
            </div>
          )
        }
        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={`ul-${idx}`} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span className="flex-1">{renderInline(trimmed.slice(2), `ul-${idx}`)}</span>
            </div>
          )
        }
        return <p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>
      })}
    </div>
  )
}
