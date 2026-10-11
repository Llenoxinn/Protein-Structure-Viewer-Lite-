import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { filterAtoms, computeElementComposition } from '../src/utils/structureFilters.js'

const SAMPLE_ATOMS = [
  { element: 'C', chainID: 'A', recordType: 'ATOM', isWater: false },
  { element: 'N', chainID: 'A', recordType: 'ATOM', isWater: false },
  { element: 'C', chainID: 'B', recordType: 'ATOM', isWater: false },
  { element: 'FE', chainID: 'A', recordType: 'HETATM', isWater: false },
  { element: 'O', chainID: 'A', recordType: 'HETATM', isWater: true },
]

describe('structureFilters', () => {
  it('hides water by default while keeping polymer and ligand atoms', () => {
    const out = filterAtoms(SAMPLE_ATOMS)
    assert.equal(out.length, 4)
    assert.equal(out.some((a) => a.isWater), false)
  })

  it('filters hidden chains, ligands, and toggles water on', () => {
    const out = filterAtoms(SAMPLE_ATOMS, {
      hiddenChains: ['B'],
      showLigands: false,
      showWater: true,
    })
    assert.equal(out.length, 3)
    assert.equal(out.some((a) => a.chainID === 'B'), false)
    assert.equal(out.some((a) => a.element === 'FE'), false)
    assert.equal(out.some((a) => a.isWater), true)
  })

  it('computes sorted element composition percentages', () => {
    const comp = computeElementComposition(SAMPLE_ATOMS)
    assert.equal(comp[0].element, 'C')
    assert.equal(comp[0].count, 2)
    assert.equal(comp[0].percent, 40)
    assert.equal(comp.length, 4)
  })
})
