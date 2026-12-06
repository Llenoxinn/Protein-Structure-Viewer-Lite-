import { IconCheck } from './Icons'

export default function Toast({ toast }) {
  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-enter pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5E4E0] dark:border-white/[0.12] bg-white/95 dark:bg-[#18181C]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.12)] text-xs font-medium text-[#111111] dark:text-[#EDEDEE]"
    >
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent/15 text-accent-700 dark:text-accent">
        <IconCheck className="w-3 h-3" />
      </span>
      <span>{toast.message}</span>
    </div>
  )
}
