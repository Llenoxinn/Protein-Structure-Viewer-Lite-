import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { getAtomColor } from '../../utils/colorSchemes'

function buildFlatRibbonGeometry(curve, segments, width, thickness) {
  const frames = curve.computeFrenetFrames(segments, false)
  const pts = curve.getPoints(segments)
  const ringProfile = [
    [-width * 0.5, -thickness * 0.5],
    [width * 0.5, -thickness * 0.5],
    [width * 0.5, thickness * 0.5],
    [-width * 0.5, thickness * 0.5],
  ]

  const vertices = []
  const indices = []

  for (let i = 0; i <= segments; i++) {
    const p = pts[i]
    const N = frames.normals[i]
    const B = frames.binormals[i]
    // Taper slightly into an arrowhead tip on the last 12% of a beta sheet strand
    const t = i / segments
    const widthScale = t > 0.85 ? Math.max(0.25, 1.35 - (t - 0.85) * 6.5) : 1.0

    for (let j = 0; j < 4; j++) {
      const [u, v] = ringProfile[j]
      const su = u * widthScale
      vertices.push(
        p.x + N.x * su + B.x * v,
        p.y + N.y * su + B.y * v,
        p.z + N.z * su + B.z * v,
      )
    }
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 4
    const b = (i + 1) * 4
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4
      indices.push(a + j, b + j, b + next)
      indices.push(a + j, b + next, a + next)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export default function CartoonRibbon({
  atoms,
  colorScheme,
  customColors,
  colorContext,
  atomScale = 1,
}) {
  const segmentsData = useMemo(() => {
    if (!atoms || atoms.length === 0) return []
    const byChain = new Map()

    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i]
      if (a.name !== 'CA' && a.name !== 'P') continue
      let list = byChain.get(a.chainID)
      if (!list) {
        list = []
        byChain.set(a.chainID, list)
      }
      list.push(a)
    }

    const built = []
    for (const [chainID, chainAtoms] of byChain.entries()) {
      chainAtoms.sort((a, b) => a.resSeq - b.resSeq)
      if (chainAtoms.length < 2) continue

      // Split into contiguous secondary-structure runs with 1-residue overlap for seamless joins
      let runStart = 0
      while (runStart < chainAtoms.length) {
        const ss = chainAtoms[runStart].ss || 'coil'
        let runEnd = runStart + 1
        while (runEnd < chainAtoms.length && (chainAtoms[runEnd].ss || 'coil') === ss) {
          runEnd++
        }

        const sliceStart = Math.max(0, runStart - 1)
        const sliceEnd = Math.min(chainAtoms.length, runEnd + 1)
        const runAtoms = chainAtoms.slice(sliceStart, sliceEnd)

        if (runAtoms.length >= 2) {
          const curve = new THREE.CatmullRomCurve3(
            runAtoms.map((a) => new THREE.Vector3(a.x, a.y, a.z)),
          )
          const steps = Math.min(Math.max(runAtoms.length * 8, 18), 420)
          const midAtom = runAtoms[Math.floor(runAtoms.length / 2)]

          let geometry
          if (ss === 'sheet') {
            geometry = buildFlatRibbonGeometry(curve, steps, 1.05 * atomScale, 0.24 * atomScale)
          } else if (ss === 'helix') {
            geometry = new THREE.TubeGeometry(curve, steps, 0.52 * atomScale, 14, false)
          } else {
            geometry = new THREE.TubeGeometry(curve, steps, 0.19 * atomScale, 10, false)
          }

          built.push({
            key: `${chainID}-${runStart}-${ss}`,
            ss,
            sampleAtom: midAtom,
            geometry,
          })
        }

        runStart = runEnd
      }
    }

    return built
  }, [atoms, atomScale])

  useEffect(() => {
    return () => {
      for (let i = 0; i < segmentsData.length; i++) {
        segmentsData[i].geometry.dispose()
      }
    }
  }, [segmentsData])

  return segmentsData.map((seg) => (
    <mesh key={seg.key} geometry={seg.geometry}>
      <meshPhysicalMaterial
        color={getAtomColor(seg.sampleAtom, colorScheme, customColors, colorContext)}
        roughness={seg.ss === 'helix' ? 0.28 : 0.38}
        metalness={0.08}
        clearcoat={seg.ss === 'helix' ? 0.35 : 0.15}
        clearcoatRoughness={0.28}
        side={seg.ss === 'sheet' ? THREE.DoubleSide : THREE.FrontSide}
      />
    </mesh>
  ))
}
