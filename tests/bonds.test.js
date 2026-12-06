import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { inferBonds } from '../src/utils/bondInference.js'

describe('bondInference', () => {
  it('infers covalent bonds within covalent-radii threshold via spatial hash', () => {
    const atoms = [
      { serial: 1, element: 'N', chainID: 'A', x: 0, y: 0, z: 0, isWater: false },
      { serial: 2, element: 'C', chainID: 'A', x: 1.46, y: 0, z: 0, isWater: false },
      { serial: 3, element: 'C', chainID: 'A', x: 2.98, y: 0, z: 0, isWater: false },
      { serial: 4, element: 'O', chainID: 'A', x: 2.98, y: 1.23, z: 0, isWater: false },
      // Far away atom — should not bond
      { serial: 5, element: 'C', chainID: 'A', x: 10, y: 10, z: 10, isWater: false },
      // Water — should be skipped by spatial inference
      { serial: 6, element: 'O', chainID: 'A', x: 1.46, y: 1.4, z: 0, isWater: true },
    ]

    const bonds = inferBonds(atoms)
    const pairs = bonds.map((b) => `${b.a}-${b.b}`).sort()
    assert.deepEqual(pairs, ['0-1', '1-2', '2-3'])
  })

  it('honors explicit CONECT records even across chains', () => {
    const atoms = [
      { serial: 10, element: 'S', chainID: 'A', x: 0, y: 0, z: 0, isWater: false },
      { serial: 20, element: 'S', chainID: 'B', x: 2.05, y: 0, z: 0, isWater: false },
    ]

    assert.equal(inferBonds(atoms).length, 0)
    const withConect = inferBonds(atoms, [[10, 20]])
    assert.equal(withConect.length, 1)
    assert.equal(withConect[0].a, 0)
    assert.equal(withConect[0].b, 1)
  })

  it('skips heavy spatial inference when atom count exceeds maxAtoms cap', () => {
    const atoms = [
      { serial: 1, element: 'C', chainID: 'A', x: 0, y: 0, z: 0, isWater: false },
      { serial: 2, element: 'C', chainID: 'A', x: 1.5, y: 0, z: 0, isWater: false },
    ]
    const bonds = inferBonds(atoms, [], { maxAtoms: 1 })
    assert.equal(bonds.length, 0)
  })
})
