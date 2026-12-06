import { useMemo, useLayoutEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { getAtomColor, getAtomRadius } from '../../utils/colorSchemes'

const DUMMY = new THREE.Object3D()
const TMP_COLOR = new THREE.Color()

function AtomGroup({
  atoms,
  radius,
  colorScheme,
  customColors,
  colorContext,
  atomScale,
  radiusMultiplier,
  onAtomHover,
  onAtomClick,
  sphereSegs,
}) {
  const ref = useRef()
  const count = atoms.length
  const r = radius * atomScale * radiusMultiplier
  const segs = sphereSegs || 20

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh || count === 0) return

    for (let i = 0; i < count; i++) {
      const atom = atoms[i]
      DUMMY.position.set(atom.x, atom.y, atom.z)
      DUMMY.rotation.set(0, 0, 0)
      DUMMY.scale.set(1, 1, 1)
      DUMMY.updateMatrix()
      mesh.setMatrixAt(i, DUMMY.matrix)
      TMP_COLOR.set(getAtomColor(atom, colorScheme, customColors, colorContext))
      mesh.setColorAt(i, TMP_COLOR)
    }

    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [atoms, colorScheme, customColors, colorContext, count])

  const handlePointerOver = useCallback(
    (e) => {
      e.stopPropagation()
      const atom = atoms[e.instanceId]
      if (atom && onAtomHover) onAtomHover(atom)
    },
    [atoms, onAtomHover],
  )

  const handlePointerOut = useCallback(
    (e) => {
      e.stopPropagation()
      if (onAtomHover) onAtomHover(null)
    },
    [onAtomHover],
  )

  const handleClick = useCallback(
    (e) => {
      e.stopPropagation()
      const atom = atoms[e.instanceId]
      if (atom && onAtomClick) onAtomClick(atom)
    },
    [atoms, onAtomClick],
  )

  if (count === 0) return null

  return (
    <instancedMesh
      ref={ref}
      args={[null, null, count]}
      frustumCulled={false}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <sphereGeometry args={[r, segs, segs]} />
      <meshPhysicalMaterial
        roughness={0.3}
        metalness={0.08}
        clearcoat={0.28}
        clearcoatRoughness={0.26}
      />
    </instancedMesh>
  )
}

export default function AtomSpheres({
  atoms,
  colorScheme,
  customColors,
  colorContext,
  atomScale = 1,
  radiusMultiplier = 1,
  onAtomHover,
  onAtomClick,
  sphereSegs = 20,
}) {
  const groups = useMemo(() => {
    if (!atoms || atoms.length === 0) return []
    const map = new Map()
    for (let i = 0; i < atoms.length; i++) {
      const atom = atoms[i]
      const el = atom.element || 'C'
      let bucket = map.get(el)
      if (!bucket) {
        bucket = []
        map.set(el, bucket)
      }
      bucket.push(atom)
    }
    return Array.from(map.entries())
  }, [atoms])

  return groups.map(([element, groupAtoms]) => (
    <AtomGroup
      key={`${element}-${groupAtoms.length}`}
      atoms={groupAtoms}
      radius={getAtomRadius(element)}
      colorScheme={colorScheme}
      customColors={customColors}
      colorContext={colorContext}
      atomScale={atomScale}
      radiusMultiplier={radiusMultiplier}
      onAtomHover={onAtomHover}
      onAtomClick={onAtomClick}
      sphereSegs={sphereSegs}
    />
  ))
}
