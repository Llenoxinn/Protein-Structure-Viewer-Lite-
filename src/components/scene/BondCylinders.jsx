import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { getAtomColor } from '../../utils/colorSchemes'

const UP = new THREE.Vector3(0, 1, 0)
const DUMMY = new THREE.Object3D()
const POS_A = new THREE.Vector3()
const POS_B = new THREE.Vector3()
const MID = new THREE.Vector3()
const DIR = new THREE.Vector3()
const QUAT = new THREE.Quaternion()
const COLOR = new THREE.Color()

export default function BondCylinders({
  atoms,
  bonds,
  colorScheme,
  customColors,
  colorContext,
  atomScale = 1,
}) {
  const ref = useRef()
  const halfCount = (bonds?.length || 0) * 2
  const radius = Math.max(0.08, 0.12 * atomScale)

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh || !bonds || bonds.length === 0) return

    let idx = 0
    for (let i = 0; i < bonds.length; i++) {
      const bond = bonds[i]
      const atomA = atoms[bond.a]
      const atomB = atoms[bond.b]
      if (!atomA || !atomB) continue

      POS_A.set(atomA.x, atomA.y, atomA.z)
      POS_B.set(atomB.x, atomB.y, atomB.z)
      DIR.subVectors(POS_B, POS_A)
      const len = DIR.length()
      if (len < 0.001) continue

      DIR.divideScalar(len)
      QUAT.setFromUnitVectors(UP, DIR)
      const halfLen = len * 0.5

      // First half: atomA -> midpoint
      MID.copy(POS_A).addScaledVector(DIR, halfLen * 0.5)
      DUMMY.position.copy(MID)
      DUMMY.quaternion.copy(QUAT)
      DUMMY.scale.set(radius, halfLen, radius)
      DUMMY.updateMatrix()
      mesh.setMatrixAt(idx, DUMMY.matrix)
      COLOR.set(getAtomColor(atomA, colorScheme, customColors, colorContext))
      mesh.setColorAt(idx, COLOR)
      idx++

      // Second half: midpoint -> atomB
      MID.copy(POS_B).addScaledVector(DIR, -halfLen * 0.5)
      DUMMY.position.copy(MID)
      DUMMY.quaternion.copy(QUAT)
      DUMMY.scale.set(radius, halfLen, radius)
      DUMMY.updateMatrix()
      mesh.setMatrixAt(idx, DUMMY.matrix)
      COLOR.set(getAtomColor(atomB, colorScheme, customColors, colorContext))
      mesh.setColorAt(idx, COLOR)
      idx++
    }

    mesh.count = idx
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [atoms, bonds, colorScheme, customColors, colorContext, radius])

  if (halfCount === 0) return null

  return (
    <instancedMesh key={halfCount} ref={ref} args={[null, null, halfCount]} frustumCulled={false}>
      <cylinderGeometry args={[1, 1, 1, 8, 1]} />
      <meshPhysicalMaterial
        roughness={0.34}
        metalness={0.08}
        clearcoat={0.2}
        clearcoatRoughness={0.3}
      />
    </instancedMesh>
  )
}
