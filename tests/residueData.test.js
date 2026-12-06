import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  toOneLetter,
  isSolventResidue,
  getHydrophobicity,
  getCovalentRadius,
} from '../src/utils/residueData.js'

describe('residueData', () => {
  it('maps 3-letter amino acid and nucleotide codes to 1-letter symbols', () => {
    assert.equal(toOneLetter('ALA'), 'A')
    assert.equal(toOneLetter('trp'), 'W')
    assert.equal(toOneLetter('MSE'), 'M')
    assert.equal(toOneLetter('DG'), 'G')
    assert.equal(toOneLetter('UNKNOWN'), 'X')
    assert.equal(toOneLetter(''), 'X')
  })

  it('detects common solvent residue names', () => {
    assert.equal(isSolventResidue('HOH'), true)
    assert.equal(isSolventResidue('wat'), true)
    assert.equal(isSolventResidue('DOD'), true)
    assert.equal(isSolventResidue('ALA'), false)
    assert.equal(isSolventResidue('HEM'), false)
  })

  it('returns Kyte-Doolittle hydropathy values with 0 fallback', () => {
    assert.equal(getHydrophobicity('ILE'), 4.5)
    assert.equal(getHydrophobicity('ARG'), -4.5)
    assert.equal(getHydrophobicity('LIG'), 0)
  })

  it('returns covalent radii in Angstroms', () => {
    assert.equal(getCovalentRadius('C'), 0.76)
    assert.equal(getCovalentRadius('n'), 0.71)
    assert.equal(getCovalentRadius('ZZ'), 0.9)
  })
})
