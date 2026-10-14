import { useCallback, useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getPresetCameraPosition } from '../../utils/geometryMath'

export default function CameraRig({
  fitDistance,
  sceneRef,
  onCycleColorScheme,
  onCycleRenderMode,
  onToggleMeasureMode,
  onToggleFog,
  onToggleAutoRotate,
  pdbId = 'structure',
  renderMode = 'cartoon',
}) {
  const { gl, scene, camera, controls } = useThree()
  const animRef = useRef(null)

  const cancelAnimation = useCallback(() => {
    animRef.current = null
  }, [])

  const resetCamera = useCallback(() => {
    animRef.current = null
    camera.position.set(0, 0, fitDistance)
    camera.lookAt(0, 0, 0)
    if (controls) {
      controls.target.set(0, 0, 0)
      controls.update()
    }
  }, [camera, controls, fitDistance])

  const setPresetView = useCallback(
    (presetKey) => {
      const target = controls ? controls.target : new THREE.Vector3(0, 0, 0)
      const [px, py, pz] = getPresetCameraPosition(presetKey, fitDistance, target)
      animRef.current = {
        goalPos: new THREE.Vector3(px, py, pz),
        goalTarget: new THREE.Vector3(0, 0, 0),
      }
    },
    [controls, fitDistance],
  )

  const focusPoint = useCallback(
    (point) => {
      if (!point) return
      const goalTarget = new THREE.Vector3(point.x, point.y, point.z)
      const dir = camera.position.clone().sub(controls ? controls.target : new THREE.Vector3())
      if (dir.lengthSq() < 0.001) dir.set(0, 0, 1)
      dir.normalize()
      const closeDist = Math.min(Math.max(fitDistance * 0.34, 10), 26)
      const goalPos = goalTarget.clone().addScaledVector(dir, closeDist)
      animRef.current = { goalPos, goalTarget }
    },
    [camera, controls, fitDistance],
  )

  // Cancel lerp immediately if user drags or zooms OrbitControls
  useEffect(() => {
    if (!controls) return
    controls.addEventListener('start', cancelAnimation)
    return () => controls.removeEventListener('start', cancelAnimation)
  }, [controls, cancelAnimation])

  useFrame((_, delta) => {
    const anim = animRef.current
    if (!anim) return
    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05))
    camera.position.lerp(anim.goalPos, alpha)
    if (controls) {
      controls.target.lerp(anim.goalTarget, alpha)
      controls.update()
    } else {
      camera.lookAt(anim.goalTarget)
    }

    const posDone = camera.position.distanceToSquared(anim.goalPos) < 0.004
    const targetDone = !controls || controls.target.distanceToSquared(anim.goalTarget) < 0.004
    if (posDone && targetDone) {
      camera.position.copy(anim.goalPos)
      if (controls) {
        controls.target.copy(anim.goalTarget)
        controls.update()
      }
      animRef.current = null
    }
  })

  // Auto-frame whenever a new structure changes the bounding radius
  useEffect(() => {
    resetCamera()
  }, [resetCamera])

  useEffect(() => {
    if (sceneRef) {
      sceneRef.current = {
        resetCamera,
        setPresetView,
        focusPoint,
        downloadPNG: () => {
          gl.render(scene, camera)
          const link = document.createElement('a')
          const safeId = (pdbId || 'structure').replace(/[^a-zA-Z0-9_-]/g, '')
          link.download = `${safeId}-${renderMode}.png`
          link.href = gl.domElement.toDataURL('image/png')
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        },
      }
    }
    return () => {
      if (sceneRef) sceneRef.current = null
    }
  }, [gl, scene, camera, sceneRef, resetCamera, setPresetView, focusPoint, pdbId, renderMode])

  useEffect(() => {
    const handler = (e) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)
      ) {
        return
      }
      if (e.key === 'r' || e.key === 'R') resetCamera()
      if (e.key === 'e' || e.key === 'E') onCycleColorScheme?.()
      if (e.key === 'm' || e.key === 'M') onCycleRenderMode?.()
      if (e.key === 'd' || e.key === 'D') onToggleMeasureMode?.()
      if (e.key === 'f' || e.key === 'F') onToggleFog?.()
      if (e.code === 'Space') {
        e.preventDefault()
        onToggleAutoRotate?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [
    resetCamera,
    onCycleColorScheme,
    onCycleRenderMode,
    onToggleMeasureMode,
    onToggleFog,
    onToggleAutoRotate,
  ])

  return null
}
