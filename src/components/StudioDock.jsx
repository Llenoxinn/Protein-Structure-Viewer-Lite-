import { useState, useRef, useEffect } from 'react'
import { CAMERA_PRESETS } from '../utils/geometryMath'
import {
  IconRuler,
  IconFog,
  IconSpin,
  IconTarget,
  IconDownload,
  IconLink,
  IconCube,
  IconChevronDown,
} from './Icons'

const RENDER_MODES = [
  { id: 'cartoon', label: 'Cartoon' },
  { id: 'ball-stick', label: 'Ball+Stick' },
  { id: 'spheres', label: 'Spheres' },
  { id: 'backbone', label: 'Backbone' },
  { id: 'both', label: 'Both' },
]

const COLOR_SCHEMES = [
  { id: 'element', label: 'Element (CPK)' },
  { id: 'chain', label: 'Chain' },
  { id: 'secondary', label: 'Secondary' },
  { id: 'bfactor', label: 'B-Factor' },
  { id: 'hydrophobicity', label: 'Hydrophobicity' },
  { id: 'residue', label: 'Residue' },
]

export default function StudioDock({
  renderMode,
  setRenderMode,
  colorScheme,
  setColorScheme,
  measureMode,
  setMeasureMode,
  depthFog,
  setDepthFog,
  autoRotate,
  setAutoRotate,
  onSelectCameraPreset,
  onResetCamera,
  onExportPNG,
  onShareLink,
}) {
  const [camMenuOpen, setCamMenuOpen] = useState(false)
  const camMenuRef = useRef(null)

  useEffect(() => {
    if (!camMenuOpen) return
    const onPointerDown = (e) => {
      if (camMenuRef.current && !camMenuRef.current.contains(e.target)) {
        setCamMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [camMenuOpen])

  return (
    <div className="flex items-end justify-between gap-3">
      {/* Bottom-Left Keyboard Hints (Desktop xl+) */}
      <div className="hidden xl:flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-[#E5E4E0]/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#141417]/80 backdrop-blur-md text-[10px] text-[#6B6A67] dark:text-white/55">
        <span className="inline-flex items-center gap-1">
          <kbd className="kbd-key">M</kbd> Mode
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className="kbd-key">E</kbd> Color
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className="kbd-key">D</kbd> Measure
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className="kbd-key">R</kbd> Reset
        </span>
      </div>

      {/* Bottom-Center Viewport Studio Dock */}
      <div className="pointer-events-auto studio-surface mx-auto flex flex-wrap items-center justify-center gap-1.5 p-1.5">
        {/* Render Mode Segmented Control */}
        <div
          role="radiogroup"
          aria-label="Render mode"
          className="inline-flex items-center p-0.5 rounded-lg bg-[#F5F4F0] dark:bg-white/[0.05] border border-[#E5E4E0] dark:border-white/[0.08]"
        >
          {RENDER_MODES.map((mode) => {
            const active = renderMode === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRenderMode(mode.id)}
                className={`btn-press px-2 sm:px-2.5 py-1 rounded-[5px] text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  active
                    ? 'bg-white dark:bg-[#222227] text-[#111111] dark:text-white font-medium border border-[#E5E4E0] dark:border-white/10'
                    : 'text-[#6B6A67] dark:text-white/55 hover:text-[#111111] dark:hover:text-white/85 border border-transparent'
                }`}
              >
                {mode.label}
              </button>
            )
          })}
        </div>

        <div className="hidden sm:block w-px h-5 bg-[#E5E4E0] dark:bg-white/10" />

        {/* Color Scheme Selector */}
        <div className="relative">
          <select
            aria-label="Color scheme"
            value={colorScheme}
            onChange={(e) => setColorScheme(e.target.value)}
            className="pl-2.5 pr-6 py-1.5 rounded-lg border border-[#E5E4E0] dark:border-white/10 bg-[#F5F4F0] dark:bg-white/[0.05] text-[#111111] dark:text-[#EDEDEE] text-[11px] font-medium outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20 cursor-pointer appearance-none transition-colors"
          >
            {COLOR_SCHEMES.map((scheme) => (
              <option
                key={scheme.id}
                value={scheme.id}
                className="bg-white dark:bg-[#161619] text-[#111111] dark:text-[#EDEDEE]"
              >
                {scheme.label}
              </option>
            ))}
          </select>
          <IconChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6B6A67] dark:text-white/45" />
        </div>

        <div className="hidden sm:block w-px h-5 bg-[#E5E4E0] dark:bg-white/10" />

        {/* Viewport Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            role="switch"
            aria-checked={measureMode}
            onClick={() => setMeasureMode((v) => !v)}
            title="Measure distance in Angstroms (D)"
            className={`btn-press inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              measureMode
                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40'
                : 'text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] border border-transparent'
            }`}
          >
            <IconRuler className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Measure</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={depthFog}
            onClick={() => setDepthFog((v) => !v)}
            title="Toggle depth fog (F)"
            className={`btn-press inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              depthFog
                ? 'bg-accent/15 text-[#111111] dark:text-accent border border-accent/40'
                : 'text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] border border-transparent'
            }`}
          >
            <IconFog className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            title="Toggle auto-rotate (Space)"
            className={`btn-press inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              autoRotate
                ? 'bg-accent/15 text-[#111111] dark:text-accent border border-accent/40'
                : 'text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] border border-transparent'
            }`}
          >
            <IconSpin className="w-3.5 h-3.5" />
          </button>

          {/* Camera Axis Presets Popover (origin-aware from bottom) */}
          <div ref={camMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={camMenuOpen}
              onClick={() => setCamMenuOpen((v) => !v)}
              title="Camera axis presets"
              className="btn-press inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <IconCube className="w-3.5 h-3.5" />
            </button>

            {camMenuOpen && (
              <div
                role="menu"
                style={{ '--transform-origin': 'bottom center' }}
                className="popover-enter studio-surface absolute bottom-full mb-2 left-1/2 -translate-x-1/2 p-1.5 grid grid-cols-3 gap-1 w-40 z-30"
              >
                {Object.entries(CAMERA_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectCameraPreset?.(key)
                      setCamMenuOpen(false)
                    }}
                    className="btn-press px-2 py-1 rounded text-[11px] font-medium text-[#4A4947] dark:text-white/75 hover:bg-[#F5F4F0] dark:hover:bg-white/10 hover:text-[#111111] dark:hover:text-white"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onResetCamera}
            title="Reset camera (R)"
            aria-label="Reset camera"
            className="btn-press p-1.5 rounded-md text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <IconTarget className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onExportPNG}
            title="Export PNG snapshot"
            aria-label="Export PNG snapshot"
            className="btn-press inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <IconDownload className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={onShareLink}
            title="Copy shareable viewer URL"
            aria-label="Copy shareable link"
            className="btn-press p-1.5 rounded-md text-[#555452] dark:text-white/65 hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F0] dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <IconLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right spacer to visually balance desktop keyboard hints */}
      <div className="hidden xl:block w-[228px]" />
    </div>
  )
}
