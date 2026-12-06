import { ELEMENT_COLORS, SECONDARY_COLORS } from '../utils/colorSchemes'

export default function AtomTooltip({ atom, measureMode = false }) {
  if (!atom) return null

  const elColor = ELEMENT_COLORS[atom.element] || '#94a3b8'
  const ssColor = SECONDARY_COLORS[atom.ss] || SECONDARY_COLORS.coil

  return (
    <div
      role="status"
      aria-live="polite"
      className="tooltip-enter pointer-events-none fixed bottom-20 right-4 z-40 min-w-[186px] max-w-[220px] rounded-xl border border-[#E5E4E0] dark:border-white/10 bg-white/95 dark:bg-[#161619]/95 backdrop-blur-md px-3 py-2.5 font-mono text-[11px] leading-relaxed shadow-[0_8px_24px_rgba(0,0,0,0.1)]"
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#EAEAEA] dark:border-white/[0.08]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111] dark:text-[#EDEDEE]">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/15 dark:border-white/20"
            style={{ backgroundColor: elColor }}
          />
          {atom.name || '—'} ({atom.element || '—'})
        </span>
        {atom.ss && atom.recordType === 'ATOM' && (
          <span
            className="px-1.5 py-0.5 rounded text-[9px] uppercase font-medium"
            style={{ backgroundColor: `${ssColor}22`, color: ssColor }}
          >
            {atom.ss}
          </span>
        )}
      </div>

      <Row label="Residue" value={`${atom.resName || '?'} ${atom.resSeq ?? ''}`.trim()} />
      <Row label="Chain" value={atom.chainID?.trim() || '—'} />
      <Row label="B-Factor" value={`${(atom.bFactor ?? 0).toFixed(1)} Å²`} />

      <p className="mt-1.5 pt-1.5 border-t border-[#EAEAEA] dark:border-white/[0.08] font-sans text-[10px] text-[#787774] dark:text-white/45">
        {measureMode ? 'Click to set measurement point' : 'Click atom to pin coordinates'}
      </p>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#787774] dark:text-white/45">{label}</span>
      <span className="tabular-nums text-[#111111] dark:text-[#EDEDEE] text-right truncate">{value}</span>
    </div>
  )
}
