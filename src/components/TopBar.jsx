import { useRef, useCallback } from 'react'
import { CURATED_SPECIMENS } from '../utils/specimens'
import {
  IconSpinner,
  IconUpload,
  IconSun,
  IconMoon,
  IconSidebar,
  IconChevronDown,
  IconSearch,
  IconSequence,
  IconKeyboard,
} from './Icons'

export default function TopBar({
  onShowOverview,
  pdbId,
  setPdbId,
  onLoad,
  onFileUpload,
  loading,
  error,
  moleculeInfo,
  theme,
  toggleTheme,
  inspectorOpen,
  onToggleInspector,
  sequenceOpen,
  onToggleSequence,
  onOpenCommandPalette,
  onOpenShortcuts,
}) {
  const fileInputRef = useRef(null)
  const isDark = theme === 'dark'

  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files?.[0]
      if (file) onFileUpload(file)
      e.target.value = ''
    },
    [onFileUpload],
  )

  const handleExampleSelect = useCallback(
    (e) => {
      const id = e.target.value
      if (id) {
        setPdbId(id)
        onLoad(id)
      }
      e.target.value = ''
    },
    [onLoad, setPdbId],
  )

  const metadata = moleculeInfo?.metadata

  return (
    <div className="flex items-start justify-between gap-2 sm:gap-3">
      {/* Left: Brand + Structure Loader Pill */}
      <div className="pointer-events-auto flex flex-col gap-2 min-w-0">
        <div className="studio-surface flex flex-wrap lg:flex-nowrap items-center gap-1.5 p-1.5">
          {/* Brand */}
          <div className="flex items-center gap-2 pl-2 pr-2.5 py-1 border-r border-[#E5E4E0] dark:border-white/10">
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
            <span className="font-mono text-xs font-semibold tracking-tight text-[#111111] dark:text-[#EDEDEE]">
              PDB Viewer
            </span>
          </div>

          {/* PDB / CIF Input + Load */}
          <div className="flex items-center gap-1">
            <input
              id="pdb-id-input"
              type="text"
              aria-label="PDB or mmCIF Accession ID"
              value={pdbId}
              onChange={(e) => setPdbId(e.target.value)}
              onKeyDown={(e) => !loading && e.key === 'Enter' && onLoad()}
              placeholder="1CRN"
              spellCheck={false}
              className="w-20 sm:w-24 px-2.5 py-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.05] font-mono text-xs text-[#111111] dark:text-[#EDEDEE] placeholder-[#9B9A97] dark:placeholder-white/30 outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20 transition-colors uppercase"
            />
            <button
              type="button"
              onClick={() => onLoad()}
              disabled={loading}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#111111] text-white hover:bg-[#2A2A2D] dark:bg-accent dark:text-[#0D0D0F] dark:hover:opacity-90 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              {loading && <IconSpinner className="w-3 h-3" />}
              <span>{loading ? 'Loading' : 'Load'}</span>
            </button>
          </div>

          {/* Curated Specimens Dropdown */}
          <div className="relative">
            <select
              aria-label="Curated example structures"
              onChange={handleExampleSelect}
              disabled={loading}
              className="w-28 pl-2.5 pr-6 py-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.05] text-[#4A4947] dark:text-white/75 text-[11px] outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed appearance-none transition-colors truncate"
            >
              <option value="">Specimens</option>
              {CURATED_SPECIMENS.map((ex) => (
                <option
                  key={ex.id}
                  value={ex.id}
                  className="bg-white dark:bg-[#161619] text-[#111111] dark:text-[#EDEDEE]"
                >
                  {ex.id} — {ex.name}
                </option>
              ))}
            </select>
            <IconChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6B6A67] dark:text-white/45" />
          </div>

          {/* Upload Local File (.pdb, .ent, .cif) */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdb,.ent,.cif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            title="Upload local .pdb, .ent, or .cif file"
            className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 bg-transparent hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06] text-[#4A4947] dark:text-white/75 hover:text-[#111111] dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 text-[11px]"
          >
            <IconUpload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            title="Open Command Palette (Ctrl+K or /)"
            aria-label="Open command palette"
            className="btn-press hidden md:inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md border border-[#E5E4E0] dark:border-white/10 bg-[#F7F6F3] dark:bg-white/[0.04] hover:border-[#BDBDB8] dark:hover:border-white/20 text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 text-[11px]"
          >
            <IconSearch className="w-3 h-3" />
            <kbd className="font-mono text-[10px] opacity-75">⌘K</kbd>
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="w-fit max-w-md text-[11px] leading-snug text-[#9F2F2D] dark:text-red-300 bg-[#FDEBEC]/95 dark:bg-[#2A1416]/95 backdrop-blur-md border border-[#F5C6C8] dark:border-red-500/30 rounded-lg px-3 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
          >
            {error}
          </p>
        )}
      </div>

      {/* Center: Compact Structure Metadata Banner (Desktop xl+) */}
      {metadata && (metadata.title || metadata.resolution) && (
        <div
          title={metadata.title}
          className="pointer-events-auto hidden xl:flex items-center gap-2 min-w-0 max-w-xs 2xl:max-w-md px-3 py-2 studio-surface"
        >
          <span className="font-mono text-[11px] font-semibold text-accent-700 dark:text-accent shrink-0">
            {metadata.idCode || pdbId}
          </span>
          {metadata.title && (
            <span className="text-[11px] text-[#4A4947] dark:text-white/75 truncate">
              {metadata.title}
            </span>
          )}
          {metadata.resolution !== null && metadata.resolution !== undefined && (
            <span className="font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-[#F5F4F0] dark:bg-white/[0.07] text-[#4A4947] dark:text-white/70 shrink-0">
              {metadata.resolution.toFixed(2)} Å
            </span>
          )}
        </div>
      )}

      {/* Right: Sequence + Overview + Shortcuts + Theme + Inspector */}
      <div className="pointer-events-auto studio-surface flex items-center gap-1 p-1.5 shrink-0">
        {moleculeInfo && (
          <button
            type="button"
            onClick={onToggleSequence}
            aria-expanded={sequenceOpen}
            title="Toggle Sequence Strip"
            className={`btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              sequenceOpen
                ? 'bg-[#F5F4F0] dark:bg-white/10 text-[#111111] dark:text-white'
                : 'text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06]'
            }`}
          >
            <IconSequence className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sequence</span>
          </button>
        )}

        {onShowOverview && (
          <button
            type="button"
            onClick={onShowOverview}
            className="btn-press px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            Overview
          </button>
        )}

        <button
          type="button"
          onClick={onOpenShortcuts}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          className="btn-press hidden sm:inline-flex p-1.5 rounded-md text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <IconKeyboard className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to Light' : 'Switch to Dark'}
          className="btn-press p-1.5 rounded-md text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          {isDark ? <IconSun className="w-3.5 h-3.5" /> : <IconMoon className="w-3.5 h-3.5" />}
        </button>

        {moleculeInfo && (
          <button
            type="button"
            onClick={onToggleInspector}
            aria-expanded={inspectorOpen}
            aria-label="Toggle inspector panel"
            title="Toggle Inspector"
            className={`btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              inspectorOpen
                ? 'bg-[#F5F4F0] dark:bg-white/10 text-[#111111] dark:text-white'
                : 'text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F7F6F3] dark:hover:bg-white/[0.06]'
            }`}
          >
            <IconSidebar className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Inspector</span>
          </button>
        )}
      </div>
    </div>
  )
}
