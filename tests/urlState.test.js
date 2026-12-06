import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parseUrlState, buildShareUrl } from '../src/utils/urlState.js'

describe('urlState', () => {
  it('parses valid query parameters and rejects unknown values', () => {
    const parsed = parseUrlState(
      '?pdb=4hhb&mode=cartoon&color=secondary&theme=light&accent=biology&water=1&ligands=0&fog=0',
    )
    assert.deepEqual(parsed, {
      pdb: '4HHB',
      renderMode: 'cartoon',
      colorScheme: 'secondary',
      theme: 'light',
      accent: 'biology',
      showWater: true,
      showLigands: false,
      depthFog: false,
    })

    const invalid = parseUrlState('?pdb=../../etc&mode=invalid&color=nope&theme=neon')
    assert.deepEqual(invalid, {})
  })

  it('builds clean shareable URLs that round-trip cleanly', () => {
    const url = buildShareUrl('https://viewer.example.com/', {
      pdbId: '1ubq',
      renderMode: 'ball-stick',
      colorScheme: 'bfactor',
      theme: 'dark',
      accent: 'midnight',
      showWater: true,
      showLigands: true,
      depthFog: true,
    })
    const parsed = parseUrlState(new URL(url).search)
    assert.equal(parsed.pdb, '1UBQ')
    assert.equal(parsed.renderMode, 'ball-stick')
    assert.equal(parsed.colorScheme, 'bfactor')
    assert.equal(parsed.theme, 'dark')
    assert.equal(parsed.accent, 'midnight')
    assert.equal(parsed.showWater, true)
  })
})
