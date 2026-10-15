import { useState, useCallback, useMemo } from 'react'
import { ELEMENT_COLORS, getChainDefaultColor, getSchemeLegend } from '../utils/colorSchemes'
import { computeElementComposition } from '../utils/structureFilters'
import { IconRuler, IconTrash, IconTarget, IconClose } from './Icons'

const ACCENT_PRESETS = [
  { key: 'green', label: 'Green', color: '#4ade80' },
  { key: 'biology', label: 'Biology Red', color: '#dc2626' },
  { key: 'midnight', label: 'Midnight Blue', color: '#3b82f6' },
]

const TABS = [
  { id: 'structure', label: 'Structure' },
  { id: 'display', label: 'Display' },
  { id: 'measure', label: 'Measure' },
]

export default function InspectorPanel({
  pdbId,
  moleculeInfo,
  visibleAtoms,
  colorScheme,
  colorContext,
  atomScale,
  setAtomScale,
  depthFog,
  setDepthFog,
  hiddenChains,
  onToggleChain,
  onShowAllChains,
  showLigands,
  setShowLigands,
  showWater,
  setShowWater,
  customElementColors,
  setCustomElementColors,
  customChainColors,
  setCustomChainColors,
  onResetColors,
  accent,
  setAccent,
  measureMode,
  setMeasureMode,
  selectedAtom,
  onClearSelectedAtom,
  onFocusAtom,
  measurements,
  onRemoveMeasurement,
  onClearMeasurements,
}) {
  const [activeTab, setActiveTab] = useState('structure')

  const updateElementColor = useCallback(
    (el, color) => {
      setCustomElementColors((prev) => ({ ...prev, [el]: color }))
    },
    [setCustomElementColors],
  )

  const updateChainColor = useCallback(
    (ch, color) => {
      setCustomChainColors((prev) => ({ ...prev, [ch]: color }))
    },
    [setCustomChainColors],
  )

  const composition = useMemo(() => computeElementComposition(visibleAtoms).slice(0, 5), [visibleAtoms])
  const legend = useMemo(() => getSchemeLegend(colorScheme, colorContext), [colorScheme, colorContext])

  const hasCustomColors =
    Object.keys(customElementColors).length > 0 || Object.keys(customChainColors).length > 0
  const metadata = moleculeInfo?.metadata

  return (
    <aside
      aria-label="Structure Inspector"
      className="drawer-enter pointer-events-auto sidebar-scroll studio-surface w-[272px] max-h-full overflow-y-auto p-3.5 space-y-3.5"
    >
      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Inspector sections"
        className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#F5F4F0] dark:bg-white/[0.05] border border-[#E5E4E0] dark:border-white/[0.08]"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`btn-press relative px-2 py-1 rounded-[5px] text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                active
                  ? 'bg-white dark:bg-[#222227] text-[#111111] dark:text-white border border-[#E5E4E0] dark:border-white/10 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                  : 'text-[#6B6A67] dark:text-white/55 hover:text-[#111111] dark:hover:text-white/85 border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'measure' && measurements.length > 0 && (
                <span className="ml-1 inline-flex items-center justify-center min-w-[14px] h-[14px] px-1 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-300 font-mono text-[9px] tabular-nums">
                  {measurements.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* STRUCTURE TAB */}
      {activeTab === 'structure' && (
        <div className="space-y-3.5">
          {/* Metadata */}
          {metadata && (metadata.title || metadata.method || metadata.resolution) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#111111] dark:text-[#EDEDEE]">
                  {metadata.idCode || pdbId}
                </span>
                {metadata.resolution !== null && metadata.resolution !== undefined && (
                  <span className="font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-accent/15 text-accent-700 dark:text-accent">
                    {metadata.resolution.toFixed(2)} Å
                  </span>
                )}
              </div>
              {metadata.title && (
                <p className="text-[11px] leading-snug text-[#555452] dark:text-white/65 line-clamp-3">
                  {metadata.title}
                </p>
              )}
              {(metadata.method || metadata.depositionDate) && (
                <p className="font-mono text-[10px] text-[#787774] dark:text-white/45">
                  {[metadata.method, metadata.depositionDate].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          )}

          {/* 3-Stat Bento Strip */}
          <div className="grid grid-cols-3 gap-1.5">
            <StatTile label="Visible" value={visibleAtoms.length.toLocaleString()} />
            <StatTile label="Residues" value={moleculeInfo.residueCount.toLocaleString()} />
            <StatTile label="Chains" value={String(moleculeInfo.chains.length)} />
          </div>

          {/* Chain Visibility */}
          <div className="space-y-2 pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
                Chains
              </span>
              {hiddenChains.length > 0 && (
                <button
                  type="button"
                  onClick={onShowAllChains}
                  className="btn-press text-[10px] text-accent-700 dark:text-accent hover:underline"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {moleculeInfo.chains.map((ch) => {
                const hidden = hiddenChains.includes(ch)
                const dotColor = customChainColors[ch] || getChainDefaultColor(ch)
                return (
                  <button
                    key={ch}
                    type="button"
                    aria-pressed={!hidden}
                    onClick={() => onToggleChain(ch)}
                    title={hidden ? `Show chain ${ch}` : `Hide chain ${ch}`}
                    className={`btn-press inline-flex items-center gap-1.5 px-2 py-1 rounded-md border font-mono text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                      hidden
                        ? 'border-[#E5E4E0] dark:border-white/[0.08] bg-transparent text-[#9B9A97] dark:text-white/30 line-through opacity-60'
                        : 'border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.05] text-[#111111] dark:text-[#EDEDEE]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor, opacity: hidden ? 0.3 : 1 }}
                    />
                    <span>{ch.trim() || '—'}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Visibility Filters */}
          <div className="space-y-2 pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
              Components
            </span>
            <ToggleRow
              label="Ligands (HETATM)"
              hint={moleculeInfo.hasLigands ? 'Present' : 'None'}
              checked={showLigands}
              disabled={!moleculeInfo.hasLigands}
              onChange={setShowLigands}
            />
            <ToggleRow
              label="Water (HOH)"
              hint={moleculeInfo.hasWater ? 'Present' : 'None'}
              checked={showWater}
              disabled={!moleculeInfo.hasWater}
              onChange={setShowWater}
            />
          </div>

          {/* Element Composition */}
          {composition.length > 0 && (
            <div className="space-y-2 pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
              <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
                Composition
              </span>
              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#EAEAEA] dark:bg-white/10">
                {composition.map((item) => (
                  <div
                    key={item.element}
                    title={`${item.element}: ${item.percent.toFixed(1)}%`}
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: ELEMENT_COLORS[item.element] || '#94a3b8',
                    }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {composition.map((item) => (
                  <div key={item.element} className="inline-flex items-center gap-1 font-mono text-[10px]">
                    <span
                      className="w-2 h-2 rounded-full border border-black/15 dark:border-white/15"
                      style={{ backgroundColor: ELEMENT_COLORS[item.element] || '#94a3b8' }}
                    />
                    <span className="text-[#111111] dark:text-[#EDEDEE] font-medium">{item.element}</span>
                    <span className="tabular-nums text-[#787774] dark:text-white/45">
                      {item.percent.toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* DISPLAY TAB */}
      {activeTab === 'display' && (
        <div className="space-y-3.5">
          {/* Scale Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="atom-scale-slider"
                className="text-[10px] font-medium text-[#6B6A67] dark:text-white/50 uppercase tracking-[0.06em]"
              >
                Geometry Scale
              </label>
              <span className="font-mono tabular-nums text-[11px] text-[#4A4947] dark:text-white/75">
                {atomScale.toFixed(1)}×
              </span>
            </div>
            <input
              id="atom-scale-slider"
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={atomScale}
              onChange={(e) => setAtomScale(parseFloat(e.target.value))}
              className="studio-range w-full"
            />
          </div>

          {/* Depth Cueing Toggle */}
          <div className="pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <ToggleRow
              label="Depth Cueing (Fog)"
              hint="F"
              checked={depthFog}
              onChange={setDepthFog}
            />
          </div>

          {/* Palette & Scientific Legend */}
          <div className="space-y-2.5 pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium text-[#6B6A67] dark:text-white/50 uppercase tracking-[0.06em]">
                {legend ? 'Color Legend' : 'Custom Palette'}
              </p>
              {!legend && hasCustomColors && (
                <button
                  type="button"
                  onClick={onResetColors}
                  className="btn-press text-[10px] text-[#6B6A67] dark:text-white/55 hover:text-[#111111] dark:hover:text-white"
                >
                  Reset
                </button>
              )}
            </div>

            {legend ? (
              legend.type === 'categorical' ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {legend.items.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-white/[0.04]"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[10px] text-[#2F3437] dark:text-white/80 truncate">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : legend.type === 'gradient' ? (
                <div className="space-y-1.5">
                  <div
                    className="h-2.5 w-full rounded-full border border-black/10 dark:border-white/10"
                    style={{ background: legend.gradient }}
                  />
                  <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[#6B6A67] dark:text-white/55">
                    <span>{legend.minLabel}</span>
                    <span>{legend.maxLabel}</span>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] leading-relaxed text-[#787774] dark:text-white/50">
                  {legend.text}
                </p>
              )
            ) : colorScheme === 'chain' ? (
              <div className="flex flex-wrap gap-1.5">
                {moleculeInfo.chains.map((ch) => (
                  <label
                    key={ch}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-white/[0.04] hover:border-[#BDBDB8] dark:hover:border-white/20 cursor-pointer transition-colors"
                  >
                    <input
                      type="color"
                      aria-label={`Color for chain ${ch}`}
                      value={customChainColors[ch] || getChainDefaultColor(ch)}
                      onChange={(e) => updateChainColor(ch, e.target.value)}
                      className="color-swatch w-3.5 h-3.5 cursor-pointer shrink-0"
                    />
                    <span className="font-mono text-[11px] text-[#2F3437] dark:text-white/80">
                      {ch.trim() || '—'}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {['C', 'N', 'O', 'S', 'H', 'P'].map((el) => (
                  <label
                    key={el}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-white/[0.04] hover:border-[#BDBDB8] dark:hover:border-white/20 cursor-pointer transition-colors"
                  >
                    <input
                      type="color"
                      aria-label={`Color for element ${el}`}
                      value={customElementColors[el] || ELEMENT_COLORS[el]}
                      onChange={(e) => updateElementColor(el, e.target.value)}
                      className="color-swatch w-3.5 h-3.5 cursor-pointer shrink-0"
                    />
                    <span className="font-mono text-[11px] text-[#2F3437] dark:text-white/80">{el}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Theme Accent */}
          <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <span className="text-[10px] font-medium text-[#6B6A67] dark:text-white/50 uppercase tracking-[0.06em]">
              Studio Accent
            </span>
            <div className="flex items-center gap-2">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setAccent(p.key)}
                  aria-label={`Accent: ${p.label}`}
                  aria-pressed={accent === p.key}
                  title={p.label}
                  className={`btn-press w-4 h-4 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                    accent === p.key
                      ? 'ring-2 ring-offset-2 ring-[#111111] dark:ring-white/85 ring-offset-white dark:ring-offset-[#141417]'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: p.color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MEASURE & SELECTION TAB */}
      {activeTab === 'measure' && (
        <div className="space-y-3.5">
          {/* Measure Mode Toggle */}
          <div className="rounded-lg border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.04] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] dark:text-[#EDEDEE]">
                <IconRuler className="w-3.5 h-3.5 text-sky-500" />
                Distance Tool
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={measureMode}
                onClick={() => setMeasureMode((v) => !v)}
                className={`btn-press px-2 py-0.5 rounded text-[10px] font-medium ${
                  measureMode
                    ? 'bg-sky-500 text-white'
                    : 'bg-white dark:bg-white/10 text-[#555452] dark:text-white/70 border border-[#E5E4E0] dark:border-white/10'
                }`}
              >
                {measureMode ? 'Active' : 'Off'}
              </button>
            </div>
            <p className="text-[11px] leading-snug text-[#6B6A67] dark:text-white/55">
              {measureMode
                ? 'Click any two atoms in Spheres, Ball+Stick, or Both mode to measure Euclidean distance in Å.'
                : 'Enable Measure Mode (D) to measure inter-atomic distances directly in 3D.'}
            </p>
          </div>

          {/* Selected / Pinned Atom */}
          <div className="space-y-2 pt-2 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
                Pinned Atom
              </span>
              {selectedAtom && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onFocusAtom(selectedAtom)}
                    title="Focus camera on atom"
                    className="btn-press p-1 rounded text-[#555452] dark:text-white/60 hover:text-accent-700 dark:hover:text-accent"
                  >
                    <IconTarget className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={onClearSelectedAtom}
                    title="Unpin atom"
                    className="btn-press p-1 rounded text-[#555452] dark:text-white/60 hover:text-[#111111] dark:hover:text-white"
                  >
                    <IconClose className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {selectedAtom ? (
              <div className="rounded-lg border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.04] p-2.5 font-mono text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#787774] dark:text-white/45">Atom</span>
                  <span className="text-[#111111] dark:text-[#EDEDEE] font-medium">
                    {selectedAtom.name} ({selectedAtom.element}) #{selectedAtom.serial}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774] dark:text-white/45">Residue</span>
                  <span className="text-[#111111] dark:text-[#EDEDEE]">
                    {selectedAtom.resName} {selectedAtom.resSeq} · Chain {selectedAtom.chainID}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774] dark:text-white/45">B-Factor</span>
                  <span className="tabular-nums text-[#111111] dark:text-[#EDEDEE]">
                    {(selectedAtom.bFactor ?? 0).toFixed(2)} Å²
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787774] dark:text-white/45">XYZ (Å)</span>
                  <span className="tabular-nums text-[#111111] dark:text-[#EDEDEE]">
                    {selectedAtom.x.toFixed(1)}, {selectedAtom.y.toFixed(1)}, {selectedAtom.z.toFixed(1)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#787774] dark:text-white/45">
                Click any atom sphere to inspect its coordinates and B-factor.
              </p>
            )}
          </div>

          {/* Measurements List */}
          <div className="space-y-2 pt-2 border-t border-[#E5E4E0] dark:border-white/[0.08]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#6B6A67] dark:text-white/50">
                Distances ({measurements.length})
              </span>
              {measurements.length > 0 && (
                <button
                  type="button"
                  onClick={onClearMeasurements}
                  className="btn-press text-[10px] text-[#9F2F2D] dark:text-red-400 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {measurements.length === 0 ? (
              <p className="text-[11px] text-[#787774] dark:text-white/45">
                No distance measurements yet.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {measurements.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-[#555452] dark:text-white/65 truncate">
                        {m.atomA.resName}{m.atomA.resSeq}:{m.atomA.name} ↔ {m.atomB.resName}{m.atomB.resSeq}:{m.atomB.name}
                      </p>
                      <p className="font-mono text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-300">
                        {m.distance.toFixed(2)} Å
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveMeasurement(m.id)}
                      aria-label="Remove measurement"
                      className="btn-press p-1 rounded text-[#787774] dark:text-white/45 hover:text-[#9F2F2D] dark:hover:text-red-400 shrink-0"
                    >
                      <IconTrash className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}

function StatTile({ label, value }) {
  return (
    <div className="rounded-lg border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-white/[0.04] px-2 py-1.5">
      <p className="text-[9px] uppercase tracking-[0.06em] text-[#787774] dark:text-white/45">{label}</p>
      <p className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#111111] dark:text-[#EDEDEE] truncate">
        {value}
      </p>
    </div>
  )
}

function ToggleRow({ label, hint, checked, disabled = false, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border border-[#E5E4E0] dark:border-white/[0.08] bg-[#F7F6F3] dark:bg-white/[0.04] hover:border-[#BDBDB8] dark:hover:border-white/20 disabled:opacity-45 disabled:cursor-not-allowed transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <span className="text-[11px] font-medium text-[#2F3437] dark:text-white/80">{label}</span>
      <span className="flex items-center gap-2">
        {hint && <span className="font-mono text-[9px] text-[#787774] dark:text-white/40">{hint}</span>}
        <span
          className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
            checked ? 'bg-accent' : 'bg-[#D6D5D0] dark:bg-white/15'
          }`}
        >
          <span
            className={`inline-block h-3 w-3 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-3.5' : 'translate-x-0.5'
            }`}
          />
        </span>
      </span>
    </button>
  )
}
