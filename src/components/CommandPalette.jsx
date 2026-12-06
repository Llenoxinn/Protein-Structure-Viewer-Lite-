import { useState, useEffect, useMemo, useRef } from 'react'
import { CURATED_SPECIMENS } from '../utils/specimens'
import { CAMERA_PRESETS } from '../utils/geometryMath'
import { IconSearch, IconClose } from './Icons'

export default function CommandPalette(props) {
  if (!props.open) return null
  return <CommandPaletteDialog {...props} />
}

function CommandPaletteDialog({
  onClose,
  onLoadStructure,
  onSetRenderMode,
  onSetColorScheme,
  onSelectCameraPreset,
  onResetCamera,
  onToggleMeasureMode,
  onToggleWater,
  onToggleLigands,
  onToggleFog,
  onToggleSequence,
  onToggleTheme,
  onExportPNG,
  onShareLink,
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const items = useMemo(() => {
    const base = [
      ...CURATED_SPECIMENS.map((s) => ({
        id: `specimen-${s.id}`,
        group: 'Specimens',
        label: `${s.id} — ${s.name}`,
        hint: `${s.atoms} · ${s.resolution}`,
        keywords: `${s.id} ${s.name} ${s.category}`.toLowerCase(),
        run: () => onLoadStructure(s.id),
      })),
      ...[
        ['cartoon', 'Cartoon Ribbon'],
        ['ball-stick', 'Ball & Stick'],
        ['spheres', 'Space-Filling Spheres'],
        ['backbone', 'Backbone Tube'],
        ['both', 'Spheres + Backbone'],
      ].map(([mode, label]) => ({
        id: `mode-${mode}`,
        group: 'Render Mode',
        label: `Render: ${label}`,
        hint: 'M',
        keywords: `render mode ${mode} ${label}`.toLowerCase(),
        run: () => onSetRenderMode(mode),
      })),
      ...[
        ['element', 'Element (CPK)'],
        ['chain', 'Chain'],
        ['secondary', 'Secondary Structure'],
        ['bfactor', 'B-Factor Flexibility'],
        ['hydrophobicity', 'Hydrophobicity (Kyte-Doolittle)'],
        ['residue', 'Residue Hash'],
      ].map(([scheme, label]) => ({
        id: `color-${scheme}`,
        group: 'Color Scheme',
        label: `Color: ${label}`,
        hint: 'E',
        keywords: `color scheme ${scheme} ${label}`.toLowerCase(),
        run: () => onSetColorScheme(scheme),
      })),
      ...Object.entries(CAMERA_PRESETS).map(([key, preset]) => ({
        id: `cam-${key}`,
        group: 'Camera',
        label: `View: ${preset.label}`,
        hint: 'Axis',
        keywords: `camera view axis ${key} ${preset.label}`.toLowerCase(),
        run: () => onSelectCameraPreset(key),
      })),
      {
        id: 'act-reset',
        group: 'Actions',
        label: 'Reset Camera & Framing',
        hint: 'R',
        keywords: 'reset camera fit center',
        run: onResetCamera,
      },
      {
        id: 'act-measure',
        group: 'Actions',
        label: 'Toggle Distance Measure Mode',
        hint: 'D',
        keywords: 'measure distance angstrom ruler',
        run: onToggleMeasureMode,
      },
      {
        id: 'act-water',
        group: 'Actions',
        label: 'Toggle Solvent / Water (HOH)',
        hint: 'Filter',
        keywords: 'water solvent hoh filter toggle',
        run: onToggleWater,
      },
      {
        id: 'act-ligands',
        group: 'Actions',
        label: 'Toggle Ligands (HETATM)',
        hint: 'Filter',
        keywords: 'ligands hetatm filter toggle',
        run: onToggleLigands,
      },
      {
        id: 'act-fog',
        group: 'Actions',
        label: 'Toggle Depth Cueing (Fog)',
        hint: 'F',
        keywords: 'fog depth cueing toggle',
        run: onToggleFog,
      },
      {
        id: 'act-seq',
        group: 'Actions',
        label: 'Toggle Sequence Strip',
        hint: 'UI',
        keywords: 'sequence strip chain residue ribbon',
        run: onToggleSequence,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: 'Switch Light / Dark Theme',
        hint: 'Theme',
        keywords: 'theme dark light mode toggle',
        run: onToggleTheme,
      },
      {
        id: 'act-png',
        group: 'Actions',
        label: 'Export PNG Snapshot',
        hint: 'PNG',
        keywords: 'export png screenshot image download',
        run: onExportPNG,
      },
      {
        id: 'act-share',
        group: 'Actions',
        label: 'Copy Shareable Viewer Link',
        hint: 'URL',
        keywords: 'share copy link url state',
        run: onShareLink,
      },
    ]

    const q = query.trim().toLowerCase()
    if (!q) return base.slice(0, 14)

    const matched = base.filter(
      (item) => item.label.toLowerCase().includes(q) || item.keywords.includes(q),
    )

    const trimmedUpper = query.trim().toUpperCase()
    if (/^[A-Z0-9]{4}$/.test(trimmedUpper) && !matched.some((m) => m.id === `specimen-${trimmedUpper}`)) {
      matched.unshift({
        id: `direct-${trimmedUpper}`,
        group: 'RCSB Fetch',
        label: `Load PDB / mmCIF "${trimmedUpper}" from RCSB`,
        hint: 'Enter',
        keywords: trimmedUpper.toLowerCase(),
        run: () => onLoadStructure(trimmedUpper),
      })
    }

    return matched.slice(0, 16)
  }, [
    query,
    onLoadStructure,
    onSetRenderMode,
    onSetColorScheme,
    onSelectCameraPreset,
    onResetCamera,
    onToggleMeasureMode,
    onToggleWater,
    onToggleLigands,
    onToggleFog,
    onToggleSequence,
    onToggleTheme,
    onExportPNG,
    onShareLink,
  ])

  const execute = (item) => {
    if (!item) return
    onClose()
    item.run()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      execute(items[activeIndex])
    }
  }

  // Intentionally zero open/close animation per keyboard-initiated tool speed principles
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button
        type="button"
        aria-label="Close command palette backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[#E5E4E0] dark:border-white/15 bg-white dark:bg-[#141417] shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
      >
        <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-[#E5E4E0] dark:border-white/10">
          <IconSearch className="w-4 h-4 text-[#787774] dark:text-white/45 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jump to PDB ID, render mode, color scheme, or action..."
            className="flex-1 bg-transparent text-sm text-[#111111] dark:text-[#EDEDEE] placeholder-[#9B9A97] dark:placeholder-white/35 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded text-[#787774] dark:text-white/45 hover:text-[#111111] dark:hover:text-white"
          >
            <IconClose className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="sidebar-scroll max-h-80 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[#787774] dark:text-white/45">
              No matching commands. Type a 4-character PDB ID (e.g. 1GFL) to load directly.
            </p>
          ) : (
            items.map((item, idx) => {
              const selected = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs ${
                    selected
                      ? 'bg-[#F5F4F0] dark:bg-white/10 text-[#111111] dark:text-white'
                      : 'text-[#4A4947] dark:text-white/75'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#787774] dark:text-white/40 w-20 shrink-0">
                      {item.group}
                    </span>
                    <span className="font-medium truncate">{item.label}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#787774] dark:text-white/45 shrink-0">
                    {item.hint}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
