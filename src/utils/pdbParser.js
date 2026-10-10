import { isSolventResidue, toOneLetter } from './residueData.js'

const PDB_BASE = import.meta.env?.VITE_PDB_BASE_URL || 'https://files.rcsb.org'

export async function fetchPDB(pdbId) {
  const id = pdbId.trim().toUpperCase()
  const url = `${PDB_BASE}/download/${id}.pdb`

  let res
  try {
    res = await fetch(url)
  } catch {
    throw new Error('Network error: could not reach RCSB PDB server')
  }

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`PDB ID "${id}" not found`)
    }
    throw new Error(`Failed to fetch PDB (HTTP ${res.status})`)
  }

  return await res.text()
}

export async function fetchStructure(pdbId) {
  const id = pdbId.trim().toUpperCase()
  const pdbUrl = `${PDB_BASE}/download/${id}.pdb`

  let res
  try {
    res = await fetch(pdbUrl)
  } catch {
    throw new Error('Network error: could not reach RCSB PDB server')
  }

  if (res.ok) {
    return { id, format: 'pdb', text: await res.text() }
  }

  if (res.status === 404) {
    const cifUrl = `${PDB_BASE}/download/${id}.cif`
    let cifRes
    try {
      cifRes = await fetch(cifUrl)
    } catch {
      throw new Error('Network error: could not reach RCSB PDB server')
    }
    if (cifRes.ok) {
      return { id, format: 'cif', text: await cifRes.text() }
    }
    throw new Error(`Structure "${id}" not found on RCSB PDB`)
  }

  throw new Error(`Failed to fetch structure (HTTP ${res.status})`)
}

export function buildSequenceAndStats(atoms, secondaryStructure = { helices: [], sheets: [] }) {
  const chains = new Set()
  const residueMap = new Map()
  const elementCounts = {}
  let minB = Infinity
  let maxB = -Infinity
  let hasLigands = false
  let hasWater = false

  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i]
    chains.add(atom.chainID)

    elementCounts[atom.element] = (elementCounts[atom.element] || 0) + 1

    if (typeof atom.bFactor === 'number' && !Number.isNaN(atom.bFactor)) {
      if (atom.bFactor < minB) minB = atom.bFactor
      if (atom.bFactor > maxB) maxB = atom.bFactor
    }

    if (atom.isWater) {
      hasWater = true
    } else if (atom.recordType === 'HETATM') {
      hasLigands = true
    }

    const resKey = `${atom.chainID}:${atom.resSeq}`
    if (!atom.isWater) {
      let entry = residueMap.get(resKey)
      if (!entry) {
        entry = {
          key: resKey,
          chainID: atom.chainID,
          resSeq: atom.resSeq,
          resName: atom.resName,
          oneLetter: toOneLetter(atom.resName),
          ss: atom.ss || 'coil',
          recordType: atom.recordType || 'ATOM',
          atomCount: 0,
          bSum: 0,
          caPos: null,
          sumX: 0,
          sumY: 0,
          sumZ: 0,
        }
        residueMap.set(resKey, entry)
      }
      entry.atomCount += 1
      entry.bSum += atom.bFactor || 0
      entry.sumX += atom.x
      entry.sumY += atom.y
      entry.sumZ += atom.z
      if (atom.name === 'CA' || atom.name === "C3'" || atom.name === 'P') {
        entry.caPos = { x: atom.x, y: atom.y, z: atom.z }
      }
    }
  }

  const sequences = {}
  for (const entry of residueMap.values()) {
    if (entry.recordType !== 'ATOM') continue
    if (!sequences[entry.chainID]) sequences[entry.chainID] = []
    sequences[entry.chainID].push({
      key: entry.key,
      chainID: entry.chainID,
      resSeq: entry.resSeq,
      resName: entry.resName,
      oneLetter: entry.oneLetter,
      ss: entry.ss,
      atomCount: entry.atomCount,
      avgBFactor: entry.atomCount > 0 ? entry.bSum / entry.atomCount : 0,
      caPos: entry.caPos || {
        x: entry.sumX / entry.atomCount,
        y: entry.sumY / entry.atomCount,
        z: entry.sumZ / entry.atomCount,
      },
    })
  }

  for (const chainId of Object.keys(sequences)) {
    sequences[chainId].sort((a, b) => a.resSeq - b.resSeq)
  }

  const allResidues = new Set(atoms.map((a) => `${a.chainID}:${a.resSeq}`))

  return {
    chains,
    residueCount: allResidues.size,
    atomCount: atoms.length,
    bFactorRange: minB <= maxB ? { min: minB, max: maxB } : { min: 0, max: 100 },
    hasLigands,
    hasWater,
    elementCounts,
    sequences,
    secondaryStructure,
  }
}

export function classifySecondaryStructure(chainID, resSeq, secondaryStructure) {
  const helices = secondaryStructure?.helices || []
  for (let i = 0; i < helices.length; i++) {
    const h = helices[i]
    if (h.chainID === chainID && resSeq >= h.startSeq && resSeq <= h.endSeq) {
      return 'helix'
    }
  }
  const sheets = secondaryStructure?.sheets || []
  for (let i = 0; i < sheets.length; i++) {
    const s = sheets[i]
    if (s.chainID === chainID && resSeq >= s.startSeq && resSeq <= s.endSeq) {
      return 'sheet'
    }
  }
  return 'coil'
}

export function parsePDB(pdbText) {
  const atoms = []
  const helices = []
  const sheets = []
  const conectSet = new Set()
  const conectBonds = []
  const titleParts = []
  const metadata = {
    idCode: '',
    classification: '',
    depositionDate: '',
    title: '',
    method: '',
    resolution: null,
  }

  const lines = pdbText.split(/\r?\n/)

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const recordType = line.slice(0, 6).trim()

    if (recordType === 'HEADER') {
      metadata.classification = line.slice(10, 50).trim()
      metadata.depositionDate = line.slice(50, 59).trim()
      metadata.idCode = line.slice(62, 66).trim()
      continue
    }

    if (recordType === 'TITLE') {
      const part = line.slice(10, 80).trim()
      if (part) titleParts.push(part)
      continue
    }

    if (recordType === 'EXPDTA') {
      const method = line.slice(10, 79).trim()
      if (method && !metadata.method) metadata.method = method
      continue
    }

    if (recordType === 'REMARK' && line.slice(7, 10).trim() === '2') {
      const match = line.match(/RESOLUTION\.\s+([\d.]+)\s+ANGSTROMS/i)
      if (match) {
        const res = parseFloat(match[1])
        if (!Number.isNaN(res)) metadata.resolution = res
      }
      continue
    }

    if (recordType === 'HELIX') {
      const chainID = line.slice(19, 20) || ' '
      const startSeq = parseInt(line.slice(21, 25).trim(), 10)
      const endSeq = parseInt(line.slice(33, 37).trim(), 10)
      if (!Number.isNaN(startSeq) && !Number.isNaN(endSeq)) {
        helices.push({ chainID, startSeq, endSeq })
      }
      continue
    }

    if (recordType === 'SHEET') {
      const chainID = line.slice(21, 22) || ' '
      const startSeq = parseInt(line.slice(22, 26).trim(), 10)
      const endSeq = parseInt(line.slice(33, 37).trim(), 10)
      if (!Number.isNaN(startSeq) && !Number.isNaN(endSeq)) {
        sheets.push({ chainID, startSeq, endSeq })
      }
      continue
    }

    if (recordType === 'CONECT') {
      const src = parseInt(line.slice(6, 11).trim(), 10)
      if (Number.isNaN(src)) continue
      for (const offset of [11, 16, 21, 26]) {
        const dst = parseInt(line.slice(offset, offset + 5).trim(), 10)
        if (Number.isNaN(dst) || dst === src) continue
        const a = Math.min(src, dst)
        const b = Math.max(src, dst)
        const key = `${a}:${b}`
        if (!conectSet.has(key)) {
          conectSet.add(key)
          conectBonds.push([a, b])
        }
      }
      continue
    }

    if (recordType !== 'ATOM' && recordType !== 'HETATM') continue

    const serial = parseInt(line.slice(6, 11).trim(), 10)
    const name = line.slice(12, 16).trim()
    const resName = line.slice(17, 20).trim()
    const chainID = line.slice(21, 22) || ' '
    const resSeq = parseInt(line.slice(22, 26).trim(), 10)
    const x = parseFloat(line.slice(30, 38).trim())
    const y = parseFloat(line.slice(38, 46).trim())
    const z = parseFloat(line.slice(46, 54).trim())
    const occRaw = parseFloat(line.slice(54, 60).trim())
    const bRaw = parseFloat(line.slice(60, 66).trim())
    const rawElement = line.slice(76, 78).trim()
    const element = (rawElement || name.replace(/[0-9]/g, '').charAt(0) || 'C').toUpperCase()

    if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(z)) continue

    const isWater = isSolventResidue(resName)

    atoms.push({
      serial,
      name,
      resName,
      chainID,
      resSeq,
      x,
      y,
      z,
      element,
      recordType,
      occupancy: Number.isNaN(occRaw) ? 1.0 : occRaw,
      bFactor: Number.isNaN(bRaw) ? 0.0 : bRaw,
      isWater,
      ss: 'coil',
    })
  }

  metadata.title = titleParts.join(' ').replace(/\s+/g, ' ').trim()
  const secondaryStructure = { helices, sheets }

  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i]
    if (atom.recordType === 'ATOM') {
      atom.ss = classifySecondaryStructure(atom.chainID, atom.resSeq, secondaryStructure)
    }
  }

  const stats = buildSequenceAndStats(atoms, secondaryStructure)

  return {
    atoms,
    ...stats,
    metadata,
    conectBonds,
  }
}

export function centerAtoms(atoms) {
  if (atoms.length === 0) return []

  let sx = 0
  let sy = 0
  let sz = 0
  for (let i = 0; i < atoms.length; i++) {
    sx += atoms[i].x
    sy += atoms[i].y
    sz += atoms[i].z
  }
  const cx = sx / atoms.length
  const cy = sy / atoms.length
  const cz = sz / atoms.length

  return atoms.map((a) => ({
    ...a,
    x: a.x - cx,
    y: a.y - cy,
    z: a.z - cz,
  }))
}

export function centerStructure(parsed) {
  if (!parsed || !parsed.atoms || parsed.atoms.length === 0) {
    return { ...parsed, atoms: [], centroid: { x: 0, y: 0, z: 0 } }
  }

  let sx = 0
  let sy = 0
  let sz = 0
  for (let i = 0; i < parsed.atoms.length; i++) {
    sx += parsed.atoms[i].x
    sy += parsed.atoms[i].y
    sz += parsed.atoms[i].z
  }
  const cx = sx / parsed.atoms.length
  const cy = sy / parsed.atoms.length
  const cz = sz / parsed.atoms.length

  const atoms = parsed.atoms.map((a) => ({
    ...a,
    x: a.x - cx,
    y: a.y - cy,
    z: a.z - cz,
  }))

  const sequences = {}
  for (const [chainID, list] of Object.entries(parsed.sequences || {})) {
    sequences[chainID] = list.map((res) => ({
      ...res,
      caPos: res.caPos
        ? { x: res.caPos.x - cx, y: res.caPos.y - cy, z: res.caPos.z - cz }
        : null,
    }))
  }

  return {
    ...parsed,
    atoms,
    sequences,
    centroid: { x: cx, y: cy, z: cz },
  }
}
