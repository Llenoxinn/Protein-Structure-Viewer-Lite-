export const RESIDUE_ONE_LETTER = {
  ALA: 'A',
  ARG: 'R',
  ASN: 'N',
  ASP: 'D',
  CYS: 'C',
  GLN: 'Q',
  GLU: 'E',
  GLY: 'G',
  HIS: 'H',
  ILE: 'I',
  LEU: 'L',
  LYS: 'K',
  MET: 'M',
  PHE: 'F',
  PRO: 'P',
  SER: 'S',
  THR: 'T',
  TRP: 'W',
  TYR: 'Y',
  VAL: 'V',
  MSE: 'M',
  SEC: 'U',
  PYL: 'O',
  DA: 'A',
  DT: 'T',
  DG: 'G',
  DC: 'C',
  A: 'A',
  U: 'U',
  G: 'G',
  C: 'C',
}

// Kyte-Doolittle hydropathy scale (-4.5 hydrophilic to +4.5 hydrophobic)
export const HYDROPHOBICITY_SCALE = {
  ILE: 4.5,
  VAL: 4.2,
  LEU: 3.8,
  PHE: 2.8,
  CYS: 2.5,
  MET: 1.9,
  MSE: 1.9,
  ALA: 1.8,
  GLY: -0.4,
  THR: -0.7,
  SER: -0.8,
  TRP: -0.9,
  TYR: -1.3,
  PRO: -1.6,
  HIS: -3.2,
  GLU: -3.5,
  GLN: -3.5,
  ASP: -3.5,
  ASN: -3.5,
  LYS: -3.9,
  ARG: -4.5,
}

export const SOLVENT_RESIDUES = new Set(['HOH', 'WAT', 'DOD', 'SOL'])

// Approximate covalent radii in Angstroms (Cordero et al. / standard PDB values)
export const COVALENT_RADII = {
  H: 0.31,
  C: 0.76,
  N: 0.71,
  O: 0.66,
  F: 0.57,
  P: 1.07,
  S: 1.05,
  CL: 1.02,
  BR: 1.2,
  I: 1.39,
  SE: 1.2,
  FE: 1.32,
  ZN: 1.22,
  MG: 1.41,
  CA: 1.76,
  NA: 1.66,
  K: 2.03,
  CU: 1.32,
  MN: 1.39,
}

export function toOneLetter(resName) {
  if (!resName) return 'X'
  const key = resName.trim().toUpperCase()
  return RESIDUE_ONE_LETTER[key] || 'X'
}

export function isSolventResidue(resName) {
  if (!resName) return false
  return SOLVENT_RESIDUES.has(resName.trim().toUpperCase())
}

export function getHydrophobicity(resName) {
  if (!resName) return 0
  const key = resName.trim().toUpperCase()
  return key in HYDROPHOBICITY_SCALE ? HYDROPHOBICITY_SCALE[key] : 0
}

export function getCovalentRadius(element) {
  if (!element) return 0.76
  const key = element.trim().toUpperCase()
  return COVALENT_RADII[key] || 0.9
}
