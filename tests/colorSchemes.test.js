import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  getAtomColor,
  getSchemeLegend,
  SECONDARY_COLORS,
} from '../src/utils/colorSchemes.js'

describe('colorSchemes (scientific schemes)', () => {
  it('colors secondary structure and HETATM ligands distinctly', () => {
    assert.equal(
      getAtomColor({ element: 'C', recordType: 'ATOM', ss: 'helix', isWater: false }, 'secondary'),
      SECONDARY_COLORS.helix,
    )
    assert.equal(
      getAtomColor({ element: 'C', recordType: 'ATOM', ss: 'sheet', isWater: false }, 'secondary'),
      SECONDARY_COLORS.sheet,
    )
    assert.equal(
      getAtomColor({ element: 'FE', recordType: 'HETATM', ss: 'coil', isWater: false }, 'secondary'),
      SECONDARY_COLORS.ligand,
    )
  })

  it('maps B-factor range from blue (low) through white (mid) to red (high)', () => {
    const ctx = { bFactorRange: { min: 10, max: 50 } }
    assert.equal(getAtomColor({ bFactor: 10 }, 'bfactor', {}, ctx), '#3b82f6')
    assert.equal(getAtomColor({ bFactor: 30 }, 'bfactor', {}, ctx), '#e2e8f0')
    assert.equal(getAtomColor({ bFactor: 50 }, 'bfactor', {}, ctx), '#ef4444')
  })

  it('maps Kyte-Doolittle hydrophobicity from hydrophilic cyan to hydrophobic orange', () => {
    assert.equal(getAtomColor({ resName: 'ARG' }, 'hydrophobicity'), '#38bdf8')
    assert.equal(getAtomColor({ resName: 'ILE' }, 'hydrophobicity'), '#ea580c')
  })

  it('returns structured legend metadata for scientific schemes', () => {
    const ssLegend = getSchemeLegend('secondary')
    assert.equal(ssLegend.type, 'categorical')
    assert.equal(ssLegend.items.length, 4)

    const bLegend = getSchemeLegend('bfactor', { bFactorRange: { min: 5, max: 45 } })
    assert.equal(bLegend.type, 'gradient')
    assert.match(bLegend.minLabel, /5\.0/)
    assert.match(bLegend.maxLabel, /45\.0/)
  })
})
