export const VALID_RENDER_MODES = ['cartoon', 'ball-stick', 'spheres', 'backbone', 'both']
export const VALID_COLOR_SCHEMES = [
  'element',
  'chain',
  'secondary',
  'bfactor',
  'hydrophobicity',
  'residue',
]
export const VALID_THEMES = ['dark', 'light']
export const VALID_ACCENTS = ['green', 'biology', 'midnight']

export function parseUrlState(search) {
  if (!search || typeof search !== 'string') return {}
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const result = {}

  const pdb = params.get('pdb')?.trim().toUpperCase()
  if (pdb && /^[A-Z0-9_-]{1,16}$/.test(pdb)) {
    result.pdb = pdb
  }

  const mode = params.get('mode')?.trim().toLowerCase()
  if (mode && VALID_RENDER_MODES.includes(mode)) {
    result.renderMode = mode
  }

  const color = params.get('color')?.trim().toLowerCase()
  if (color && VALID_COLOR_SCHEMES.includes(color)) {
    result.colorScheme = color
  }

  const theme = params.get('theme')?.trim().toLowerCase()
  if (theme && VALID_THEMES.includes(theme)) {
    result.theme = theme
  }

  const accent = params.get('accent')?.trim().toLowerCase()
  if (accent && VALID_ACCENTS.includes(accent)) {
    result.accent = accent
  }

  if (params.has('water')) {
    result.showWater = params.get('water') === '1' || params.get('water') === 'true'
  }
  if (params.has('ligands')) {
    result.showLigands = params.get('ligands') !== '0' && params.get('ligands') !== 'false'
  }
  if (params.has('fog')) {
    result.depthFog = params.get('fog') !== '0' && params.get('fog') !== 'false'
  }

  return result
}

export function buildShareUrl(baseUrl, state = {}) {
  const url = new URL(baseUrl)
  const params = new URLSearchParams()

  if (state.pdbId) params.set('pdb', state.pdbId.trim().toUpperCase())
  if (state.renderMode && VALID_RENDER_MODES.includes(state.renderMode)) {
    params.set('mode', state.renderMode)
  }
  if (state.colorScheme && VALID_COLOR_SCHEMES.includes(state.colorScheme)) {
    params.set('color', state.colorScheme)
  }
  if (state.theme && VALID_THEMES.includes(state.theme)) {
    params.set('theme', state.theme)
  }
  if (state.accent && VALID_ACCENTS.includes(state.accent)) {
    params.set('accent', state.accent)
  }
  if (state.showWater) params.set('water', '1')
  if (state.showLigands === false) params.set('ligands', '0')
  if (state.depthFog === false) params.set('fog', '0')

  url.search = params.toString()
  return url.toString()
}
