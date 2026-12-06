import { useState, useEffect } from 'react'
import { SECONDARY_COLORS } from '../utils/colorSchemes'

export default function SequenceStrip({
  sequences = {},
  onHoverResidue,
  onSelectResidue,
}) {
  const chainIds = Object.keys(sequences)
  const [activeChain, setActiveChain] = useState(chainIds[0] || '')

  useEffect(() => {
    if (!sequences[activeChain]) {
      setActiveChain(chainIds[0] || '')
    }
  }, [sequences, activeChain, chainIds])

  if (chainIds.length === 0) return null
  const residues = sequences[activeChain] || []
  if (residues.length === 0) return null

  return (
    <div
      aria-label="Polymer sequence strip"
      className="pointer-events-auto studio-surface mx-auto w-full max-w-4xl px-2.5 py-2 flex items-center gap-2.5"
    >
      {/* Chain Selector Pills */}
      <div className="flex items-center gap-1 pr-2 border-r border-[#E5E4E0] dark:border-white/10 shrink-0">
        {chainIds.slice(0, 6).map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setActiveChain(ch)}
            aria-pressed={activeChain === ch}
            className={`btn-press px-2 py-1 rounded font-mono text-[10px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              activeChain === ch
                ? 'bg-[#111111] text-white dark:bg-accent dark:text-[#0D0D0F]'
                : 'bg-[#F5F4F0] dark:bg-white/[0.06] text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white'
            }`}
          >
            {ch.trim() || 'A'}
          </button>
        ))}
      </div>

      {/* Scrollable Residue Ribbon */}
      <div
        className="sidebar-scroll flex items-end gap-0.5 overflow-x-auto pb-0.5 flex-1"
        onMouseLeave={() => onHoverResidue?.(null)}
      >
        {residues.map((res, idx) => {
          const ssColor = SECONDARY_COLORS[res.ss] || SECONDARY_COLORS.coil
          const showTick = idx === 0 || res.resSeq % 10 === 0
          return (
            <button
              key={res.key}
              type="button"
              onMouseEnter={() => onHoverResidue?.(res)}
              onFocus={() => onHoverResidue?.(res)}
              onBlur={() => onHoverResidue?.(null)}
              onClick={() => onSelectResidue?.(res)}
              title={`${res.resName} ${res.resSeq} (Chain ${res.chainID}) · ${res.ss} — Click to focus`}
              className="group relative flex flex-col items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded"
            >
              <span className="h-3 font-mono text-[8px] tabular-nums text-[#787774] dark:text-white/40 leading-none">
                {showTick ? res.resSeq : ''}
              </span>
              <span className="w-5 h-6 flex items-center justify-center rounded-[4px] bg-[#F7F6F3] dark:bg-white/[0.05] group-hover:bg-accent/20 font-mono text-[11px] font-medium text-[#111111] dark:text-[#EDEDEE] transition-colors">
                {res.oneLetter}
              </span>
              <span
                className="mt-0.5 w-4 h-[2.5px] rounded-full"
                style={{ backgroundColor: ssColor }}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
