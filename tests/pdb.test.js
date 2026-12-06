import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parsePDB, centerAtoms, centerStructure } from '../src/utils/pdbParser.js'
import { getAtomColor, getChainDefaultColor, ELEMENT_COLORS } from '../src/utils/colorSchemes.js'

const SAMPLE_PDB = [
  'HEADER    PLANT PROTEIN                           30-APR-81   1CRN              ',
  'TITLE     WATER STRUCTURE OF A HYDROPHOBIC PROTEIN AT ATOMIC RESOLUTION         ',
  'TITLE    2 CRAMBIN AT 0.945 ANGSTROMS                                           ',
  'EXPDTA    X-RAY DIFFRACTION                                                     ',
  'REMARK   2 RESOLUTION.    0.94 ANGSTROMS.                                       ',
  'HELIX    1   1 ALA A    1  ALA A    1  1                                   1    ',
  'SHEET    1   A 1 GLY A   2  GLY A   2  0                                        ',
  'ATOM      1  N   ALA A   1       1.460   0.000   0.000  1.00 12.50           N  ',
  'ATOM      2  CA  ALA A   1       0.000   0.000   0.000  1.00 10.00           C  ',
  'ATOM      3  C   ALA A   1      -0.770   1.270   0.000  1.00 14.20           C  ',
  'ATOM      4  O   ALA A   1      -0.160   2.320   0.000  1.00 18.00           O  ',
  'ATOM      5  CA  GLY A   2      -2.200   1.270   0.000  0.50 22.00           C  ',
  'HETATM   10  O   HOH A  99       2.000   2.000   2.000  1.00 35.00           O  ',
  'HETATM   11  FE  HEM A 100       4.000   0.000   0.000  1.00 15.00          FE  ',
  'ATOM     12  CA  GLY B   1       bad     coord   here   1.00  0.00           C  ',
  'CONECT    1    2                                                                ',
  'CONECT    2    1    3                                                           ',
].join('\n')

describe('pdbParser', () => {
  it('parses ATOM and HETATM records and skips malformed coordinates', () => {
    const parsed = parsePDB(SAMPLE_PDB)
    assert.equal(parsed.atomCount, 7)
    assert.equal(parsed.atoms[0].name, 'N')
    assert.equal(parsed.atoms[0].element, 'N')
    assert.equal(parsed.atoms[1].element, 'C')
    assert.equal(parsed.atoms[5].resName, 'HOH')
    assert.equal(parsed.atoms[5].isWater, true)
    assert.equal(parsed.atoms[6].recordType, 'HETATM')
    assert.equal(parsed.atoms[6].isWater, false)
    assert.equal(parsed.hasWater, true)
    assert.equal(parsed.hasLigands, true)
    assert.equal(parsed.chains.has('A'), true)
    assert.equal(parsed.chains.has('B'), false)
    assert.equal(parsed.residueCount, 4)
  })

  it('extracts HEADER, TITLE, EXPDTA, REMARK 2 resolution, and secondary structure', () => {
    const parsed = parsePDB(SAMPLE_PDB)
    assert.equal(parsed.metadata.idCode, '1CRN')
    assert.equal(parsed.metadata.classification, 'PLANT PROTEIN')
    assert.equal(parsed.metadata.depositionDate, '30-APR-81')
    assert.match(parsed.metadata.title, /WATER STRUCTURE.*CRAMBIN/)
    assert.equal(parsed.metadata.method, 'X-RAY DIFFRACTION')
    assert.equal(parsed.metadata.resolution, 0.94)

    assert.equal(parsed.atoms[0].ss, 'helix')
    assert.equal(parsed.atoms[4].ss, 'sheet')
    assert.equal(parsed.atoms[6].ss, 'coil')
    assert.equal(parsed.atoms[4].occupancy, 0.5)
    assert.equal(parsed.atoms[4].bFactor, 22)
    assert.deepEqual(parsed.bFactorRange, { min: 10, max: 35 })
  })

  it('deduplicates CONECT records and extracts ordered per-chain sequences', () => {
    const parsed = parsePDB(SAMPLE_PDB)
    assert.deepEqual(parsed.conectBonds, [
      [1, 2],
      [2, 3],
    ])
    assert.equal(parsed.sequences.A.length, 2)
    assert.equal(parsed.sequences.A[0].oneLetter, 'A')
    assert.equal(parsed.sequences.A[0].ss, 'helix')
    assert.equal(parsed.sequences.A[1].oneLetter, 'G')
    assert.equal(parsed.sequences.A[1].ss, 'sheet')
  })

  it('centers atoms and sequence caPos around the origin', () => {
    const parsed = parsePDB(SAMPLE_PDB)
    const centered = centerAtoms(parsed.atoms)
    assert.equal(centered.length, 7)
    const cx = centered.reduce((s, a) => s + a.x, 0)
    const cy = centered.reduce((s, a) => s + a.y, 0)
    const cz = centered.reduce((s, a) => s + a.z, 0)
    assert.ok(Math.abs(cx) < 1e-10)
    assert.ok(Math.abs(cy) < 1e-10)
    assert.ok(Math.abs(cz) < 1e-10)
    assert.deepEqual(centerAtoms([]), [])

    const centeredStruct = centerStructure(parsed)
    const caAtom = centeredStruct.atoms.find((a) => a.name === 'CA' && a.resSeq === 1)
    assert.ok(Math.abs(centeredStruct.sequences.A[0].caPos.x - caAtom.x) < 1e-10)
    assert.ok(Math.abs(centeredStruct.sequences.A[0].caPos.y - caAtom.y) < 1e-10)
    assert.ok(Math.abs(centeredStruct.sequences.A[0].caPos.z - caAtom.z) < 1e-10)
  })
})

describe('colorSchemes (baseline compatibility)', () => {
  it('applies element colors and custom overrides', () => {
    const atom = { element: 'C', chainID: 'A', resName: 'ALA' }
    assert.equal(getAtomColor(atom, 'element'), ELEMENT_COLORS.C)
    assert.equal(getAtomColor(atom, 'element', { elements: { C: '#123456' } }), '#123456')
  })

  it('handles partial chain overrides and non-A-Z chain IDs', () => {
    const chainA = { element: 'C', chainID: 'A', resName: 'ALA' }
    const chainB = { element: 'C', chainID: 'B', resName: 'ALA' }
    const chainSpace = { element: 'C', chainID: ' ', resName: 'ALA' }
    const chainNum = { element: 'C', chainID: '1', resName: 'ALA' }

    const partial = { chains: { B: '#ff0000' } }
    assert.equal(getAtomColor(chainB, 'chain', partial), '#ff0000')
    assert.equal(getAtomColor(chainA, 'chain', partial), getChainDefaultColor('A'))
    assert.ok(getAtomColor(chainSpace, 'chain').startsWith('#'))
    assert.ok(getAtomColor(chainNum, 'chain').startsWith('#'))
  })

  it('returns deterministic HSL for residue scheme', () => {
    const color = getAtomColor({ element: 'C', chainID: 'A', resName: 'ALA' }, 'residue')
    assert.match(color, /^hsl\(\d+, 65%, 55%\)$/)
  })
})
