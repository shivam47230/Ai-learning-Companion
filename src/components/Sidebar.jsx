import React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  MessageSquareCode,
  Moon,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'tutor', label: 'AI Socratic Tutor', icon: MessageSquareCode },
  { id: 'codelab', label: 'Code & Syntax Lab', icon: Code2 },
  { id: 'reference', label: 'Concept Reference', icon: BookOpen },
  { id: 'analytics', label: 'Run Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  theme,
  onToggleTheme,
  onStartNewRun,
}) {
  const renderNavItems = (isCollapsed) => (
    <nav className="flex-1 space-y-1 px-2.5 py-2" aria-label="Primary Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive = activeTab === item.id
        return (
          <div key={item.id} className="group relative">
            <button
              type="button"
              onClick={() => {
                onSelectTab(item.id)
                onCloseMobile()
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              } ${isCollapsed ? 'justify-center px-2' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-indigo-200/80 bg-indigo-50/90 dark:border-indigo-500/30 dark:bg-indigo-500/15"
                />
              )}
              <Icon className="relative z-10 h-4.5 w-4.5 shrink-0" />
              {!isCollapsed && <span className="relative z-10 truncate">{item.label}</span>}
            </button>
            {isCollapsed && (
              <div className="pointer-events-none absolute top-1/2 left-full z-50 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800">
                {item.label}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 260 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="hidden h-screen shrink-0 flex-col border-r border-slate-200 bg-slate-50/80 backdrop-blur-sm md:flex dark:border-slate-800 dark:bg-[#111827]"
      >
        <div
          className={`flex h-16 items-center border-b border-slate-200/80 px-3 dark:border-slate-800 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-500/20">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  Teach, Don&apos;t Tell
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Binary Search Studio
                </p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="px-2.5 pt-3 pb-1">
          <div className="group relative">
            <button
              type="button"
              onClick={() => {
                onStartNewRun()
                onSelectTab('tutor')
              }}
              className={`flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-600 ${
                collapsed ? 'px-2' : ''
              }`}
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Start New Run</span>}
            </button>
            {collapsed && (
              <div className="pointer-events-none absolute top-1/2 left-full z-50 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800">
                Start New Run
              </div>
            )}
          </div>
        </div>

        {renderNavItems(collapsed)}

        <div className="border-t border-slate-200/80 p-2.5 dark:border-slate-800">
          <div className="group relative">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className={`flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 ${
                collapsed ? 'justify-center px-2' : ''
              }`}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 shrink-0 text-indigo-600" />
              )}
              {!collapsed && (
                <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              )}
            </button>
            {collapsed && (
              <div className="pointer-events-none absolute top-1/2 left-full z-50 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800">
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Teach, Don&apos;t Tell
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="px-3 pt-3 pb-1">
              <button
                type="button"
                onClick={() => {
                  onStartNewRun()
                  onSelectTab('tutor')
                  onCloseMobile()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Start New Run</span>
              </button>
            </div>
            {renderNavItems(false)}
            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-600" />
                )}
                <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
