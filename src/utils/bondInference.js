import { getCovalentRadius } from './residueData.js'

const CELL_SIZE = 2.6
const MIN_BOND_DIST = 0.4
const COVALENT_TOLERANCE = 0.42
const MAX_ATOMS_FOR_INFERENCE = 6500
const MAX_BONDS_PER_ATOM = 6

export function inferBonds(atoms, conectBonds = [], options = {}) {
  if (!atoms || atoms.length < 2) return []

  const maxAtoms = options.maxAtoms ?? MAX_ATOMS_FOR_INFERENCE
  const bonds = []
  const seen = new Set()
  const bondCount = new Int16Array(atoms.length)

  // Map atom serial -> index for explicit CONECT records
  const serialToIdx = new Map()
  for (let i = 0; i < atoms.length; i++) {
    if (atoms[i].serial !== undefined) {
      serialToIdx.set(atoms[i].serial, i)
    }
  }

  for (let i = 0; i < conectBonds.length; i++) {
    const [sA, sB] = conectBonds[i]
    const idxA = serialToIdx.get(sA)
    const idxB = serialToIdx.get(sB)
    if (idxA === undefined || idxB === undefined || idxA === idxB) continue

    const lo = Math.min(idxA, idxB)
    const hi = Math.max(idxA, idxB)
    const key = `${lo}:${hi}`
    if (seen.has(key)) continue

    const a = atoms[lo]
    const b = atoms[hi]
    const dx = a.x - b.x
    const dy = a.y - b.y
    const dz = a.z - b.z
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

    if (dist >= MIN_BOND_DIST && dist <= 3.2) {
      seen.add(key)
      bondCount[lo]++
      bondCount[hi]++
      bonds.push({ a: lo, b: hi, distance: dist })
    }
  }

  if (atoms.length > maxAtoms) {
    return bonds
  }

  // Spatial hash grid for O(N) neighbor lookup
  const grid = new Map()
  const radii = new Float32Array(atoms.length)

  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i]
    radii[i] = getCovalentRadius(atom.element)
    if (atom.isWater) continue

    const gx = Math.floor(atom.x / CELL_SIZE)
    const gy = Math.floor(atom.y / CELL_SIZE)
    const gz = Math.floor(atom.z / CELL_SIZE)
    const cellKey = `${gx},${gy},${gz}`

    let bucket = grid.get(cellKey)
    if (!bucket) {
      bucket = []
      grid.set(cellKey, bucket)
    }
    bucket.push(i)
  }

  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i]
    if (a.isWater || bondCount[i] >= MAX_BONDS_PER_ATOM) continue

    const gx = Math.floor(a.x / CELL_SIZE)
    const gy = Math.floor(a.y / CELL_SIZE)
    const gz = Math.floor(a.z / CELL_SIZE)
    const rA = radii[i]

    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        for (let oz = -1; oz <= 1; oz++) {
          const bucket = grid.get(`${gx + ox},${gy + oy},${gz + oz}`)
          if (!bucket) continue

          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k]
            if (j <= i) continue
            if (bondCount[i] >= MAX_BONDS_PER_ATOM || bondCount[j] >= MAX_BONDS_PER_ATOM) continue

            const b = atoms[j]
            // Avoid spurious non-CONECT bonds across different chains
            if (a.chainID !== b.chainID) continue

            const key = `${i}:${j}`
            if (seen.has(key)) continue

            const dx = a.x - b.x
            const dy = a.y - b.y
            const dz = a.z - b.z
            const distSq = dx * dx + dy * dy + dz * dz
            const maxDist = rA + radii[j] + COVALENT_TOLERANCE

            if (distSq >= MIN_BOND_DIST * MIN_BOND_DIST && distSq <= maxDist * maxDist) {
              seen.add(key)
              bondCount[i]++
              bondCount[j]++
              bonds.push({ a: i, b: j, distance: Math.sqrt(distSq) })
            }
          }
        }
      }
    }
  }

  return bonds
}
