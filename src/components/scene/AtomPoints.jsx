import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { getAtomColor } from '../../utils/colorSchemes'

export default function AtomPoints({
  atoms,
  colorScheme,
  customColors,
  colorContext,
  atomScale = 1,
}) {
  const ref = useRef()

  useLayoutEffect(() => {
    const points = ref.current
    if (!points || !atoms || atoms.length === 0) return

    const pos = new Float32Array(atoms.length * 3)
    const colors = new Float32Array(atoms.length * 3)
    const c = new THREE.Color()

    for (let i = 0; i < atoms.length; i++) {
      const atom = atoms[i]
      pos[i * 3] = atom.x
      pos[i * 3 + 1] = atom.y
      pos[i * 3 + 2] = atom.z
      c.set(getAtomColor(atom, colorScheme, customColors, colorContext))
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    points.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    points.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    points.geometry.attributes.position.needsUpdate = true
    points.geometry.attributes.color.needsUpdate = true
  }, [atoms, colorScheme, customColors, colorContext])

  if (!atoms || atoms.length === 0) return null

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry />
      <pointsMaterial size={0.55 * atomScale} vertexColors sizeAttenuation />
    </points>
  )
}
