import { useMemo } from 'react'
import * as THREE from 'three'
import { getAtomColor } from '../../utils/colorSchemes'

export default function BackboneTube({
  atoms,
  colorScheme,
  customColors,
  colorContext,
  atomScale = 1,
}) {
  const curves = useMemo(() => {
    if (!atoms || atoms.length === 0) return []
    const map = new Map()

    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i]
      if (a.name !== 'CA' && a.name !== 'P') continue
      let list = map.get(a.chainID)
      if (!list) {
        list = []
        map.set(a.chainID, list)
      }
      list.push(a)
    }

    return Array.from(map.entries())
      .map(([chainID, chainAtoms]) => {
        chainAtoms.sort((a, b) => a.resSeq - b.resSeq)
        return [chainID, chainAtoms]
      })
      .filter(([, chainAtoms]) => chainAtoms.length >= 2)
      .map(([chainID, chainAtoms]) => ({
        chainID,
        sampleAtom: chainAtoms[0],
        curve: new THREE.CatmullRomCurve3(chainAtoms.map((a) => new THREE.Vector3(a.x, a.y, a.z))),
        segments: Math.min(Math.max(chainAtoms.length * 6, 24), 1200),
      }))
  }, [atoms])

  return curves.map(({ chainID, sampleAtom, curve, segments }) => (
    <mesh key={chainID}>
      <tubeGeometry args={[curve, segments, 0.22 * atomScale, 12, false]} />
      <meshStandardMaterial
        color={getAtomColor(sampleAtom, colorScheme, customColors, colorContext)}
        roughness={0.35}
        metalness={0.08}
      />
    </mesh>
  ))
}
