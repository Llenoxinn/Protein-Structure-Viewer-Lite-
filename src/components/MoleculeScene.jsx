import { useMemo, memo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { computeFitDistance } from '../utils/geometryMath'
import { inferBonds } from '../utils/bondInference'
import AtomSpheres from './scene/AtomSpheres'
import AtomPoints from './scene/AtomPoints'
import BackboneTube from './scene/BackboneTube'
import BondCylinders from './scene/BondCylinders'
import CartoonRibbon from './scene/CartoonRibbon'
import MeasurementOverlay from './scene/MeasurementOverlay'
import CameraRig from './scene/CameraRig'

const CAMERA_FOV = 45

const MoleculeScene = memo(function MoleculeScene({
  atoms,
  conectBonds = [],
  colorScheme = 'element',
  customColors,
  colorContext,
  renderMode = 'cartoon',
  onAtomHover,
  onAtomClick,
  selectedAtom = null,
  pendingMeasureAtom = null,
  measurements = [],
  highlightedPos = null,
  sceneBg = '#0d0d0f',
  autoRotate = false,
  depthFog = true,
  atomScale = 1,
  pdbId = '1CRN',
  sceneRef,
  onCycleColorScheme,
  onCycleRenderMode,
  onToggleMeasureMode,
  onToggleFog,
  onToggleAutoRotate,
}) {
  const hasAtoms = atoms && atoms.length > 0
  const usePoints = hasAtoms && atoms.length > 8000
  const sphereSegs = !hasAtoms ? 20 : atoms.length > 4000 ? 10 : atoms.length > 1500 ? 16 : 24
  const fitDistance = useMemo(() => computeFitDistance(atoms, CAMERA_FOV, 1.18), [atoms])

  const showSpheres =
    hasAtoms && (renderMode === 'spheres' || renderMode === 'both' || renderMode === 'ball-stick')
  const showBackbone = hasAtoms && (renderMode === 'backbone' || renderMode === 'both')
  const showCartoon = hasAtoms && renderMode === 'cartoon'
  const showBonds = hasAtoms && renderMode === 'ball-stick' && !usePoints

  const bonds = useMemo(() => {
    if (!showBonds) return []
    return inferBonds(atoms, conectBonds)
  }, [atoms, conectBonds, showBonds])

  // In cartoon mode, still show non-water HETATM ligands as spheres so drugs/hemes stand out
  const ligandAtoms = useMemo(() => {
    if (!showCartoon || !hasAtoms) return []
    return atoms.filter((a) => a.recordType === 'HETATM' && !a.isWater)
  }, [atoms, showCartoon, hasAtoms])

  const fogNear = Math.max(fitDistance * 0.55, 8)
  const fogFar = Math.max(fitDistance * 2.15, 90)

  return (
    <Canvas
      className="w-full h-full block"
      camera={{ fov: CAMERA_FOV, position: [0, 0, fitDistance], near: 0.1, far: 2500 }}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
    >
      <color attach="background" args={[sceneBg]} />
      {depthFog && <fog attach="fog" args={[sceneBg, fogNear, fogFar]} />}

      <hemisphereLight args={['#ffffff', '#1e1e28', 0.68]} />
      <directionalLight position={[25, 30, 25]} intensity={1.38} />
      <directionalLight position={[-25, -15, -20]} intensity={0.55} color="#b8d4ff" />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.12}
        autoRotate={autoRotate}
        autoRotateSpeed={1.6}
      />

      {showSpheres && !usePoints && (
        <AtomSpheres
          atoms={atoms}
          colorScheme={colorScheme}
          customColors={customColors}
          colorContext={colorContext}
          atomScale={atomScale}
          radiusMultiplier={renderMode === 'ball-stick' ? 0.58 : 1.0}
          onAtomHover={onAtomHover}
          onAtomClick={onAtomClick}
          sphereSegs={sphereSegs}
        />
      )}

      {showSpheres && usePoints && (
        <AtomPoints
          atoms={atoms}
          colorScheme={colorScheme}
          customColors={customColors}
          colorContext={colorContext}
          atomScale={atomScale}
        />
      )}

      {showBonds && (
        <BondCylinders
          atoms={atoms}
          bonds={bonds}
          colorScheme={colorScheme}
          customColors={customColors}
          colorContext={colorContext}
          atomScale={atomScale}
        />
      )}

      {showBackbone && (
        <BackboneTube
          atoms={atoms}
          colorScheme={colorScheme}
          customColors={customColors}
          colorContext={colorContext}
          atomScale={atomScale}
        />
      )}

      {showCartoon && (
        <>
          <CartoonRibbon
            atoms={atoms}
            colorScheme={colorScheme}
            customColors={customColors}
            colorContext={colorContext}
            atomScale={atomScale}
          />
          {ligandAtoms.length > 0 && (
            <AtomSpheres
              atoms={ligandAtoms}
              colorScheme={colorScheme}
              customColors={customColors}
              colorContext={colorContext}
              atomScale={atomScale}
              radiusMultiplier={0.72}
              onAtomHover={onAtomHover}
              onAtomClick={onAtomClick}
              sphereSegs={16}
            />
          )}
        </>
      )}

      <MeasurementOverlay
        measurements={measurements}
        pendingAtom={pendingMeasureAtom}
        selectedAtom={selectedAtom}
        highlightedPos={highlightedPos}
      />

      <CameraRig
        fitDistance={fitDistance}
        sceneRef={sceneRef}
        onCycleColorScheme={onCycleColorScheme}
        onCycleRenderMode={onCycleRenderMode}
        onToggleMeasureMode={onToggleMeasureMode}
        onToggleFog={onToggleFog}
        onToggleAutoRotate={onToggleAutoRotate}
        pdbId={pdbId}
        renderMode={renderMode}
      />
    </Canvas>
  )
})

export default MoleculeScene
