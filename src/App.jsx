import { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react'
import ControlPanel from './components/ControlPanel'
import MoleculeScene from './components/MoleculeScene'
import AtomTooltip from './components/AtomTooltip'
import CommandPalette from './components/CommandPalette'
import ShortcutsModal from './components/ShortcutsModal'
import DropZoneOverlay from './components/DropZoneOverlay'
import Toast from './components/Toast'
import { IconSpinner } from './components/Icons'

const LandingPage = lazy(() => import('./components/LandingPage'))
import { fetchStructure, centerStructure } from './utils/pdbParser'
import { parseStructureText } from './utils/cifParser'
import { filterAtoms } from './utils/structureFilters'
import { computeDistance } from './utils/geometryMath'
import {
  parseUrlState,
  buildShareUrl,
  VALID_RENDER_MODES,
  VALID_COLOR_SCHEMES,
} from './utils/urlState'

export default function App() {
  const initialUrl = useMemo(() => parseUrlState(window.location.search), [])

  const [view, setView] = useState('viewer')
  const [pdbId, setPdbId] = useState(initialUrl.pdb || '1CRN')
  const [atoms, setAtoms] = useState([])
  const [conectBonds, setConectBonds] = useState([])
  const [moleculeInfo, setMoleculeInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Display & Theme
  const [colorScheme, setColorScheme] = useState(initialUrl.colorScheme || 'secondary')
  const [renderMode, setRenderMode] = useState(initialUrl.renderMode || 'cartoon')
  const [theme, setTheme] = useState(initialUrl.theme || 'dark')
  const [accent, setAccent] = useState(initialUrl.accent || 'green')
  const [atomScale, setAtomScale] = useState(1)
  const [autoRotate, setAutoRotate] = useState(false)
  const [depthFog, setDepthFog] = useState(initialUrl.depthFog !== false)
  const [customElementColors, setCustomElementColors] = useState({})
  const [customChainColors, setCustomChainColors] = useState({})

  // Visibility Filters
  const [hiddenChains, setHiddenChains] = useState([])
  const [showLigands, setShowLigands] = useState(initialUrl.showLigands !== false)
  const [showWater, setShowWater] = useState(Boolean(initialUrl.showWater))

  // Interactive Inspection, Sequence & Measurements
  const [hoveredAtom, setHoveredAtom] = useState(null)
  const [selectedAtom, setSelectedAtom] = useState(null)
  const [measureMode, setMeasureMode] = useState(false)
  const [pendingMeasureAtom, setPendingMeasureAtom] = useState(null)
  const [measurements, setMeasurements] = useState([])
  const [sequenceOpen, setSequenceOpen] = useState(false)
  const [highlightedResidue, setHighlightedResidue] = useState(null)

  // Overlays & Feedback
  const [commandOpen, setCommandOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [toast, setToast] = useState(null)

  const sceneRef = useRef(null)
  const toastTimerRef = useRef(null)
  const dragDepthRef = useRef(0)

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(null), 2400)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const customColors = useMemo(
    () => ({ elements: customElementColors, chains: customChainColors }),
    [customElementColors, customChainColors],
  )

  const colorContext = useMemo(
    () => ({ bFactorRange: moleculeInfo?.bFactorRange }),
    [moleculeInfo],
  )

  const visibleAtoms = useMemo(
    () => filterAtoms(atoms, { hiddenChains, showLigands, showWater }),
    [atoms, hiddenChains, showLigands, showWater],
  )

  // Apply theme & accent to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent)
  }, [accent])

  const applyParsedStructure = useCallback((parsed, displayId) => {
    const centered = centerStructure(parsed)
    setAtoms(centered.atoms)
    setConectBonds(centered.conectBonds || [])
    setMoleculeInfo({
      atomCount: centered.atomCount,
      residueCount: centered.residueCount,
      chains: [...centered.chains],
      metadata: centered.metadata,
      bFactorRange: centered.bFactorRange,
      hasLigands: centered.hasLigands,
      hasWater: centered.hasWater,
      sequences: centered.sequences,
    })
    setHiddenChains([])
    setSelectedAtom(null)
    setPendingMeasureAtom(null)
    setMeasurements([])
    setHighlightedResidue(null)
    if (displayId) setPdbId(displayId)
  }, [])

  const handleLoad = useCallback(
    async (overrideId) => {
      const targetId = (typeof overrideId === 'string' ? overrideId : pdbId).trim()
      if (!targetId) return

      setLoading(true)
      setError(null)
      setHoveredAtom(null)

      try {
        const fetched = await fetchStructure(targetId)
        const parsed = parseStructureText(fetched.text, fetched.format)
        if (!parsed.atoms.length) {
          throw new Error(`No atomic coordinates found in "${targetId}"`)
        }
        applyParsedStructure(parsed, fetched.id)
      } catch (err) {
        setError(err.message)
        setAtoms([])
        setConectBonds([])
        setMoleculeInfo(null)
      }

      setLoading(false)
    },
    [pdbId, applyParsedStructure],
  )

  useEffect(() => {
    let cancelled = false
    const initialId = initialUrl.pdb || '1CRN'

    async function loadInitial() {
      try {
        const fetched = await fetchStructure(initialId)
        if (cancelled) return
        const parsed = parseStructureText(fetched.text, fetched.format)
        if (!parsed.atoms.length) {
          throw new Error(`No atomic coordinates found in "${initialId}"`)
        }
        applyParsedStructure(parsed, fetched.id)
      } catch (err) {
        if (cancelled) return
        setError(err.message)
        setAtoms([])
        setConectBonds([])
        setMoleculeInfo(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadInitial()
    return () => {
      cancelled = true
    }
  }, [initialUrl.pdb, applyParsedStructure])

  const handleFileUpload = useCallback(
    (file) => {
      if (!file) return
      setLoading(true)
      setError(null)
      setHoveredAtom(null)

      const reader = new FileReader()
      reader.onload = () => {
        try {
          const text = reader.result
          const parsed = parseStructureText(text, file.name)
          if (!parsed.atoms.length) {
            throw new Error(`No atomic coordinates found in "${file.name}"`)
          }
          const cleanName = file.name.replace(/\.(pdb|ent|cif)$/i, '')
          applyParsedStructure(parsed, cleanName)
          showToast(`Loaded ${file.name}`)
        } catch (err) {
          setError(err.message)
          setAtoms([])
          setConectBonds([])
          setMoleculeInfo(null)
        }
        setLoading(false)
      }
      reader.onerror = () => {
        setError('Failed to read file')
        setLoading(false)
      }
      reader.readAsText(file)
    },
    [applyParsedStructure, showToast],
  )

  // Global keyboard shortcuts (Command Palette, Shortcuts Modal, Escape)
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShortcutsOpen(false)
        setCommandOpen((v) => !v)
        return
      }

      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)
      ) {
        return
      }

      if (e.key === '/') {
        e.preventDefault()
        setShortcutsOpen(false)
        setCommandOpen(true)
      } else if (e.key === '?') {
        e.preventDefault()
        setCommandOpen(false)
        setShortcutsOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setCommandOpen(false)
        setShortcutsOpen(false)
        setPendingMeasureAtom(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Drag-and-drop file handlers on viewport
  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    dragDepthRef.current += 1
    if (e.dataTransfer?.types?.includes('Files')) {
      setDragActive(true)
    }
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) setDragActive(false)
  }, [])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      dragDepthRef.current = 0
      setDragActive(false)
      const file = e.dataTransfer?.files?.[0]
      if (file) handleFileUpload(file)
    },
    [handleFileUpload],
  )

  const handleAtomClick = useCallback(
    (atom) => {
      if (!atom) return
      if (measureMode) {
        if (!pendingMeasureAtom) {
          setPendingMeasureAtom(atom)
          showToast(`Anchor: ${atom.resName} ${atom.resSeq}:${atom.name}`)
        } else {
          const distance = computeDistance(pendingMeasureAtom, atom)
          if (distance > 0.001) {
            setMeasurements((prev) => [
              ...prev,
              {
                id: `${Date.now()}-${prev.length}`,
                atomA: pendingMeasureAtom,
                atomB: atom,
                distance,
              },
            ])
            showToast(`Distance: ${distance.toFixed(2)} Å`)
          }
          setPendingMeasureAtom(null)
        }
      } else {
        setSelectedAtom(atom)
      }
    },
    [measureMode, pendingMeasureAtom, showToast],
  )

  const cycleColorScheme = useCallback(() => {
    setColorScheme((prev) => {
      const idx = VALID_COLOR_SCHEMES.indexOf(prev)
      return VALID_COLOR_SCHEMES[(idx + 1) % VALID_COLOR_SCHEMES.length]
    })
  }, [])

  const cycleRenderMode = useCallback(() => {
    setRenderMode((prev) => {
      const idx = VALID_RENDER_MODES.indexOf(prev)
      return VALID_RENDER_MODES[(idx + 1) % VALID_RENDER_MODES.length]
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleToggleChain = useCallback((chainID) => {
    setHiddenChains((prev) =>
      prev.includes(chainID) ? prev.filter((c) => c !== chainID) : [...prev, chainID],
    )
  }, [])

  const handleExportPNG = useCallback(() => {
    sceneRef.current?.downloadPNG?.()
    showToast('Exported PNG snapshot')
  }, [showToast])

  const handleShareLink = useCallback(async () => {
    const url = buildShareUrl(window.location.href, {
      pdbId,
      renderMode,
      colorScheme,
      theme,
      accent,
      showWater,
      showLigands,
      depthFog,
    })
    try {
      await navigator.clipboard.writeText(url)
      showToast('Copied shareable viewer URL')
    } catch {
      window.history.replaceState({}, '', url)
      showToast('Updated URL bar with viewer state')
    }
  }, [pdbId, renderMode, colorScheme, theme, accent, showWater, showLigands, depthFog, showToast])

  const handleResetCamera = useCallback(() => {
    sceneRef.current?.resetCamera?.()
  }, [])

  const handleSelectCameraPreset = useCallback((presetKey) => {
    sceneRef.current?.setPresetView?.(presetKey)
  }, [])

  const handleFocusPoint = useCallback((point) => {
    sceneRef.current?.focusPoint?.(point)
  }, [])

  const handleSelectResidue = useCallback(
    (res) => {
      if (res?.caPos) {
        sceneRef.current?.focusPoint?.(res.caPos)
        showToast(`Focused ${res.resName} ${res.resSeq} (Chain ${res.chainID})`)
      }
    },
    [showToast],
  )

  const handleResetColors = useCallback(() => {
    setCustomElementColors({})
    setCustomChainColors({})
  }, [])

  const handleLaunchViewer = useCallback(
    (targetId) => {
      setView('viewer')
      if (typeof targetId === 'string' && targetId.trim()) {
        setPdbId(targetId)
        handleLoad(targetId)
      }
    },
    [handleLoad],
  )

  const isDark = theme === 'dark'

  if (view === 'landing') {
    return (
      <Suspense
        fallback={
          <div className="h-full w-full flex items-center justify-center bg-[#FBFBFA] dark:bg-dark">
            <IconSpinner className="w-6 h-6 text-accent" />
          </div>
        }
      >
        <LandingPage
          onLaunchViewer={handleLaunchViewer}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </Suspense>
    )
  }

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative h-full w-full overflow-hidden bg-[#F7F6F3] dark:bg-dark transition-colors duration-200"
    >
      <div className="absolute inset-0">
        {visibleAtoms.length > 0 ? (
          <MoleculeScene
            atoms={visibleAtoms}
            conectBonds={conectBonds}
            colorScheme={colorScheme}
            customColors={customColors}
            colorContext={colorContext}
            renderMode={renderMode}
            onAtomHover={setHoveredAtom}
            onAtomClick={handleAtomClick}
            selectedAtom={selectedAtom}
            pendingMeasureAtom={pendingMeasureAtom}
            measurements={measurements}
            highlightedPos={highlightedResidue?.caPos || null}
            sceneBg={isDark ? '#0d0d0f' : '#F7F6F3'}
            autoRotate={autoRotate}
            depthFog={depthFog}
            atomScale={atomScale}
            pdbId={pdbId}
            sceneRef={sceneRef}
            onCycleColorScheme={cycleColorScheme}
            onCycleRenderMode={cycleRenderMode}
            onToggleMeasureMode={() => setMeasureMode((v) => !v)}
            onToggleFog={() => setDepthFog((v) => !v)}
            onToggleAutoRotate={() => setAutoRotate((v) => !v)}
          />
        ) : (
          !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center px-4">
              <p className="text-xs font-medium text-[#555452] dark:text-white/55">
                {atoms.length > 0
                  ? 'All atoms are currently hidden by active visibility filters'
                  : 'Enter a PDB ID or drop a .pdb / .cif file to view a structure'}
              </p>
              {atoms.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setHiddenChains([])
                    setShowLigands(true)
                  }}
                  className="btn-press mt-1 px-3 py-1.5 rounded-md bg-[#111111] text-white dark:bg-accent dark:text-[#0D0D0F] text-[11px] font-medium"
                >
                  Reset visibility filters
                </button>
              )}
            </div>
          )
        )}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 dark:bg-dark/60 z-40">
            <IconSpinner className="w-6 h-6 text-accent" />
          </div>
        )}
      </div>

      <ControlPanel
        onShowOverview={() => setView('landing')}
        pdbId={pdbId}
        setPdbId={setPdbId}
        onLoad={handleLoad}
        onFileUpload={handleFileUpload}
        loading={loading}
        error={error}
        colorScheme={colorScheme}
        setColorScheme={setColorScheme}
        colorContext={colorContext}
        renderMode={renderMode}
        setRenderMode={setRenderMode}
        moleculeInfo={moleculeInfo}
        visibleAtoms={visibleAtoms}
        theme={theme}
        toggleTheme={toggleTheme}
        accent={accent}
        setAccent={setAccent}
        autoRotate={autoRotate}
        setAutoRotate={setAutoRotate}
        depthFog={depthFog}
        setDepthFog={setDepthFog}
        atomScale={atomScale}
        setAtomScale={setAtomScale}
        hiddenChains={hiddenChains}
        onToggleChain={handleToggleChain}
        onShowAllChains={() => setHiddenChains([])}
        showLigands={showLigands}
        setShowLigands={setShowLigands}
        showWater={showWater}
        setShowWater={setShowWater}
        customElementColors={customElementColors}
        setCustomElementColors={setCustomElementColors}
        customChainColors={customChainColors}
        setCustomChainColors={setCustomChainColors}
        onResetColors={handleResetColors}
        measureMode={measureMode}
        setMeasureMode={setMeasureMode}
        selectedAtom={selectedAtom}
        onClearSelectedAtom={() => setSelectedAtom(null)}
        onFocusAtom={handleFocusPoint}
        measurements={measurements}
        onRemoveMeasurement={(id) => setMeasurements((prev) => prev.filter((m) => m.id !== id))}
        onClearMeasurements={() => {
          setMeasurements([])
          setPendingMeasureAtom(null)
        }}
        sequenceOpen={sequenceOpen}
        onToggleSequence={() => setSequenceOpen((v) => !v)}
        onHoverResidue={setHighlightedResidue}
        onSelectResidue={handleSelectResidue}
        onSelectCameraPreset={handleSelectCameraPreset}
        onResetCamera={handleResetCamera}
        onExportPNG={handleExportPNG}
        onShareLink={handleShareLink}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <AtomTooltip atom={hoveredAtom} measureMode={measureMode} />
      <Toast toast={toast} />
      <DropZoneOverlay visible={dragActive} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onLoadStructure={(id) => {
          setPdbId(id)
          handleLoad(id)
        }}
        onSetRenderMode={setRenderMode}
        onSetColorScheme={setColorScheme}
        onSelectCameraPreset={handleSelectCameraPreset}
        onResetCamera={handleResetCamera}
        onToggleMeasureMode={() => setMeasureMode((v) => !v)}
        onToggleWater={() => setShowWater((v) => !v)}
        onToggleLigands={() => setShowLigands((v) => !v)}
        onToggleFog={() => setDepthFog((v) => !v)}
        onToggleSequence={() => setSequenceOpen((v) => !v)}
        onToggleTheme={toggleTheme}
        onExportPNG={handleExportPNG}
        onShareLink={handleShareLink}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  )
}
