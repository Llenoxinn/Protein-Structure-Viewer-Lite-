import { useEffect } from 'react'
import { IconClose } from './Icons'

const GROUPS = [
  {
    title: 'Display & Rendering',
    rows: [
      { key: 'M', desc: 'Cycle render mode (Cartoon → Ball+Stick → Spheres → Backbone → Both)' },
      { key: 'E', desc: 'Cycle color scheme (Element → Chain → Secondary → B-Factor → Hydrophobicity → Residue)' },
      { key: 'F', desc: 'Toggle depth cueing fog' },
      { key: 'Space', desc: 'Toggle smooth camera auto-rotate' },
    ],
  },
  {
    title: 'Inspection & Camera',
    rows: [
      { key: 'D', desc: 'Toggle 3D Ångström distance measurement mode' },
      { key: 'R', desc: 'Reset camera framing to fit structure' },
      { key: 'Click', desc: 'Pin atom coordinates or pick measurement endpoints' },
    ],
  },
  {
    title: 'Navigation',
    rows: [
      { key: 'Ctrl+K', desc: 'Open instant command palette (also /)' },
      { key: '?', desc: 'Open or close this shortcuts reference' },
      { key: 'Esc', desc: 'Close active overlay or clear pending measurement' },
    ],
  },
]

export default function ShortcutsModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close shortcuts backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        style={{ '--transform-origin': 'center' }}
        className="popover-enter relative z-10 w-full max-w-md rounded-xl border border-[#E5E4E0] dark:border-white/15 bg-white dark:bg-[#141417] shadow-[0_20px_60px_rgba(0,0,0,0.35)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E4E0] dark:border-white/10">
          <h2 className="text-sm font-semibold text-[#111111] dark:text-[#EDEDEE]">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="btn-press p-1 rounded text-[#787774] dark:text-white/45 hover:text-[#111111] dark:hover:text-white"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
                {group.title}
              </h3>
              <div className="space-y-1.5">
                {group.rows.map((row) => (
                  <div key={row.key} className="flex items-start justify-between gap-4 text-xs">
                    <span className="text-[#4A4947] dark:text-white/75 leading-snug">{row.desc}</span>
                    <kbd className="kbd-key shrink-0 px-1.5">{row.key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
