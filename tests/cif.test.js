import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { isCifFormat, parseCIF, parseStructureText } from '../src/utils/cifParser.js'

const SAMPLE_CIF = [
  'data_1TEST',
  '_entry.id 1TEST',
  "_struct.title 'Synthetic Test Helix and Sheet'",
  "_exptl.method 'X-RAY DIFFRACTION'",
  '_refine.ls_d_res_high 1.45',
  'loop_',
  '_struct_conf.conf_type_id',
  '_struct_conf.beg_auth_asym_id',
  '_struct_conf.beg_auth_seq_id',
  '_struct_conf.end_auth_seq_id',
  'HELX_P A 1 2',
  'loop_',
  '_struct_sheet_range.beg_auth_asym_id',
  '_struct_sheet_range.beg_auth_seq_id',
  '_struct_sheet_range.end_auth_seq_id',
  'A 3 3',
  'loop_',
  '_atom_site.group_PDB',
  '_atom_site.id',
  '_atom_site.type_symbol',
  '_atom_site.label_atom_id',
  '_atom_site.label_comp_id',
  '_atom_site.auth_asym_id',
  '_atom_site.auth_seq_id',
  '_atom_site.Cartn_x',
  '_atom_site.Cartn_y',
  '_atom_site.Cartn_z',
  '_atom_site.occupancy',
  '_atom_site.B_iso_or_equiv',
  '_atom_site.pdbx_PDB_model_num',
  'ATOM 1 N N ALA A 1 0.000 0.000 0.000 1.00 11.50 1',
  'ATOM 2 C CA ALA A 1 1.450 0.000 0.000 1.00 12.00 1',
  'ATOM 3 C CA GLY A 3 3.000 1.000 0.000 1.00 18.00 1',
  'HETATM 4 O O HOH A 50 5.000 5.000 5.000 1.00 40.00 1',
  'ATOM 5 C CA ALA A 1 9.000 9.000 9.000 1.00 12.00 2',
].join('\n')

describe('cifParser', () => {
  it('detects mmCIF format by extension or header content', () => {
    assert.equal(isCifFormat('', '4hhb.cif'), true)
    assert.equal(isCifFormat(SAMPLE_CIF), true)
    assert.equal(isCifFormat('ATOM      1  CA  ALA A   1', '1crn.pdb'), false)
  })

  it('parses metadata, model 1 atoms, secondary structure, and sequences from mmCIF', () => {
    const parsed = parseCIF(SAMPLE_CIF)
    assert.equal(parsed.metadata.idCode, '1TEST')
    assert.equal(parsed.metadata.title, 'Synthetic Test Helix and Sheet')
    assert.equal(parsed.metadata.method, 'X-RAY DIFFRACTION')
    assert.equal(parsed.metadata.resolution, 1.45)

    // Model 2 atom should be ignored
    assert.equal(parsed.atomCount, 4)
    assert.equal(parsed.atoms[0].ss, 'helix')
    assert.equal(parsed.atoms[2].ss, 'sheet')
    assert.equal(parsed.atoms[3].isWater, true)
    assert.equal(parsed.hasWater, true)
    assert.equal(parsed.sequences.A.length, 2)
    assert.equal(parsed.sequences.A[0].oneLetter, 'A')
    assert.equal(parsed.sequences.A[1].oneLetter, 'G')
  })

  it('routes unified parseStructureText to CIF or PDB automatically', () => {
    const cifResult = parseStructureText(SAMPLE_CIF)
    assert.equal(cifResult.metadata.idCode, '1TEST')

    const pdbText = 'ATOM      1  CA  ALA A   1       1.000   2.000   3.000  1.00 10.00           C  '
    const pdbResult = parseStructureText(pdbText, 'sample.pdb')
    assert.equal(pdbResult.atomCount, 1)
    assert.equal(pdbResult.atoms[0].resName, 'ALA')
  })
})
