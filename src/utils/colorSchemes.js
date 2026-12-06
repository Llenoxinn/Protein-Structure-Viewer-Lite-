import { getHydrophobicity } from './residueData.js'

export const ELEMENT_COLORS = {
  C: '#909090',
  N: '#3050F8',
  O: '#FF0D0D',
  S: '#FFFF30',
  H: '#FFFFFF',
  P: '#FF8000',
  FE: '#E06633',
  ZN: '#7D80B0',
  MG: '#8AFF00',
  CA: '#3DFF00',
}

export const CHAIN_COLORS = [
  '#4ade80',
  '#60a5fa',
  '#f472b6',
  '#fb923c',
  '#a78bfa',
  '#34d399',
  '#fbbf24',
  '#f87171',
]

export const SECONDARY_COLORS = {
  helix: '#f43f5e',
  sheet: '#f59e0b',
  coil: '#94a3b8',
  ligand: '#10b981',
}

const DEFAULT_ELEMENT_COLOR = '#FF69B4'

function clamp01(t) {
  return t < 0 ? 0 : t > 1 ? 1 : t
}

function lerpHex(hexA, hexB, t) {
  const f = clamp01(t)
  const a = parseInt(hexA.slice(1), 16)
  const b = parseInt(hexB.slice(1), 16)
  const rA = (a >> 16) & 255
  const gA = (a >> 8) & 255
  const bA = a & 255
  const rB = (b >> 16) & 255
  const gB = (b >> 8) & 255
  const bB = b & 255
  const r = Math.round(rA + (rB - rA) * f)
  const g = Math.round(gA + (gB - gA) * f)
  const bl = Math.round(bA + (bB - bA) * f)
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`
}

function divergingGradient(t, lowHex, midHex, highHex) {
  const f = clamp01(t)
  if (f < 0.5) return lerpHex(lowHex, midHex, f * 2)
  return lerpHex(midHex, highHex, (f - 0.5) * 2)
}

export function getChainDefaultColor(chainID) {
  const idx = Math.abs((chainID || ' ').charCodeAt(0) - 65)
  return CHAIN_COLORS[idx % CHAIN_COLORS.length]
}

export function getAtomColor(atom, scheme = 'element', customColors = {}, context = {}) {
  const elementOverrides = customColors?.elements || {}
  const chainOverrides = customColors?.chains || {}

  switch (scheme) {
    case 'element':
      return elementOverrides[atom.element] || ELEMENT_COLORS[atom.element] || DEFAULT_ELEMENT_COLOR
    case 'chain':
      return chainOverrides[atom.chainID] || getChainDefaultColor(atom.chainID)
    case 'secondary': {
      if (atom.recordType === 'HETATM' && !atom.isWater) return SECONDARY_COLORS.ligand
      return SECONDARY_COLORS[atom.ss] || SECONDARY_COLORS.coil
    }
    case 'bfactor': {
      const min = context?.bFactorRange?.min ?? 0
      const max = context?.bFactorRange?.max ?? 100
      const span = max - min
      const t = span > 0.001 ? ((atom.bFactor ?? min) - min) / span : 0.5
      return divergingGradient(t, '#3b82f6', '#e2e8f0', '#ef4444')
    }
    case 'hydrophobicity': {
      const val = getHydrophobicity(atom.resName)
      const t = (val + 4.5) / 9.0
      return divergingGradient(t, '#38bdf8', '#e7e5e4', '#ea580c')
    }
    case 'residue': {
      let hash = 0
      const name = atom.resName || ''
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash)
      }
      const h = hash % 360
      return `hsl(${h < 0 ? h + 360 : h}, 65%, 55%)`
    }
    default:
      return DEFAULT_ELEMENT_COLOR
  }
}

export function getSchemeLegend(scheme, context = {}) {
  switch (scheme) {
    case 'secondary':
      return {
        type: 'categorical',
        items: [
          { label: 'Alpha Helix', color: SECONDARY_COLORS.helix },
          { label: 'Beta Sheet', color: SECONDARY_COLORS.sheet },
          { label: 'Coil / Loop', color: SECONDARY_COLORS.coil },
          { label: 'Ligand (HETATM)', color: SECONDARY_COLORS.ligand },
        ],
      }
    case 'bfactor': {
      const min = context?.bFactorRange?.min ?? 0
      const max = context?.bFactorRange?.max ?? 100
      return {
        type: 'gradient',
        gradient: 'linear-gradient(90deg, #3b82f6 0%, #e2e8f0 50%, #ef4444 100%)',
        minLabel: `${min.toFixed(1)} (rigid)`,
        maxLabel: `${max.toFixed(1)} (flexible)`,
      }
    }
    case 'hydrophobicity':
      return {
        type: 'gradient',
        gradient: 'linear-gradient(90deg, #38bdf8 0%, #e7e5e4 50%, #ea580c 100%)',
        minLabel: 'Hydrophilic (-4.5)',
        maxLabel: 'Hydrophobic (+4.5)',
      }
    case 'residue':
      return {
        type: 'note',
        text: 'Deterministic HSL hue per 3-letter amino acid or nucleotide code.',
      }
    default:
      return null
  }
}

const VDW_RADII = {
  C: 1.7,
  N: 1.55,
  O: 1.52,
  S: 1.8,
  H: 1.2,
  P: 1.8,
  FE: 1.4,
  ZN: 1.39,
  MG: 1.73,
  CA: 2.0,
}

const DEFAULT_RADIUS = 1.5
const DISPLAY_SCALE = 0.3

export function getAtomRadius(element) {
  return (VDW_RADII[element] || DEFAULT_RADIUS) * DISPLAY_SCALE
}
