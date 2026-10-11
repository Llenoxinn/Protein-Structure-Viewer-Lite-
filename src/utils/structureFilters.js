export function filterAtoms(atoms, options = {}) {
  if (!atoms || atoms.length === 0) return []
  const hiddenSet =
    options.hiddenChains instanceof Set
      ? options.hiddenChains
      : new Set(options.hiddenChains || [])
  const showLigands = options.showLigands !== false
  const showWater = Boolean(options.showWater)

  const filtered = []
  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i]
    if (hiddenSet.has(atom.chainID)) continue
    if (atom.isWater && !showWater) continue
    if (!atom.isWater && atom.recordType === 'HETATM' && !showLigands) continue
    filtered.push(atom)
  }
  return filtered
}

export function computeElementComposition(atoms) {
  if (!atoms || atoms.length === 0) return []
  const counts = new Map()
  for (let i = 0; i < atoms.length; i++) {
    const el = atoms[i].element || 'C'
    counts.set(el, (counts.get(el) || 0) + 1)
  }
  const total = atoms.length
  return Array.from(counts.entries())
    .map(([element, count]) => ({
      element,
      count,
      percent: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count)
}
