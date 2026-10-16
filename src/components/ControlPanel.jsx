import { useState } from 'react'
import TopBar from './TopBar'
import InspectorPanel from './InspectorPanel'
import SequenceStrip from './SequenceStrip'
import StudioDock from './StudioDock'

export default function ControlPanel({
  onShowOverview,
  pdbId,
  setPdbId,
  onLoad,
  onFileUpload,
  loading,
  error,
  colorScheme,
  setColorScheme,
  colorContext,
  renderMode,
  setRenderMode,
  moleculeInfo,
  visibleAtoms,
  theme,
  toggleTheme,
  accent,
  setAccent,
  autoRotate,
  setAutoRotate,
  depthFog,
  setDepthFog,
  atomScale,
  setAtomScale,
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
  measureMode,
  setMeasureMode,
  selectedAtom,
  onClearSelectedAtom,
  onFocusAtom,
  measurements,
  onRemoveMeasurement,
  onClearMeasurements,
  sequenceOpen,
  onToggleSequence,
  onHoverResidue,
  onSelectResidue,
  onSelectCameraPreset,
  onResetCamera,
  onExportPNG,
  onShareLink,
  onOpenCommandPalette,
  onOpenShortcuts,
}) {
  const [inspectorOpen, setInspectorOpen] = useState(true)

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4 select-none">
      {/* Top Floating Command Bar */}
      <TopBar
        onShowOverview={onShowOverview}
        pdbId={pdbId}
        setPdbId={setPdbId}
        onLoad={onLoad}
        onFileUpload={onFileUpload}
        loading={loading}
        error={error}
        moleculeInfo={moleculeInfo}
        theme={theme}
        toggleTheme={toggleTheme}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((v) => !v)}
        sequenceOpen={sequenceOpen}
        onToggleSequence={onToggleSequence}
        onOpenCommandPalette={onOpenCommandPalette}
        onOpenShortcuts={onOpenShortcuts}
      />

      {/* Middle: Collapsible Floating Right Inspector */}
      <div className="flex-1 flex items-start justify-end py-3 min-h-0">
        {moleculeInfo && inspectorOpen && (
          <InspectorPanel
            pdbId={pdbId}
            moleculeInfo={moleculeInfo}
            visibleAtoms={visibleAtoms}
            colorScheme={colorScheme}
            colorContext={colorContext}
            atomScale={atomScale}
            setAtomScale={setAtomScale}
            depthFog={depthFog}
            setDepthFog={setDepthFog}
            hiddenChains={hiddenChains}
            onToggleChain={onToggleChain}
            onShowAllChains={onShowAllChains}
            showLigands={showLigands}
            setShowLigands={setShowLigands}
            showWater={showWater}
            setShowWater={setShowWater}
            customElementColors={customElementColors}
            setCustomElementColors={setCustomElementColors}
            customChainColors={customChainColors}
            setCustomChainColors={setCustomChainColors}
            onResetColors={onResetColors}
            accent={accent}
            setAccent={setAccent}
            measureMode={measureMode}
            setMeasureMode={setMeasureMode}
            selectedAtom={selectedAtom}
            onClearSelectedAtom={onClearSelectedAtom}
            onFocusAtom={onFocusAtom}
            measurements={measurements}
            onRemoveMeasurement={onRemoveMeasurement}
            onClearMeasurements={onClearMeasurements}
          />
        )}
      </div>

      {/* Bottom Stack: Optional Sequence Strip + Floating Studio Dock */}
      {moleculeInfo && (
        <div className="flex flex-col gap-2">
          {sequenceOpen && (
            <SequenceStrip
              sequences={moleculeInfo.sequences}
              onHoverResidue={onHoverResidue}
              onSelectResidue={onSelectResidue}
            />
          )}

          <StudioDock
            renderMode={renderMode}
            setRenderMode={setRenderMode}
            colorScheme={colorScheme}
            setColorScheme={setColorScheme}
            measureMode={measureMode}
            setMeasureMode={setMeasureMode}
            depthFog={depthFog}
            setDepthFog={setDepthFog}
            autoRotate={autoRotate}
            setAutoRotate={setAutoRotate}
            onSelectCameraPreset={onSelectCameraPreset}
            onResetCamera={onResetCamera}
            onExportPNG={onExportPNG}
            onShareLink={onShareLink}
          />
        </div>
      )}
    </div>
  )
}
