import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeDistance,
  computeMidpoint,
  computeBoundingRadius,
  computeFitDistance,
  getPresetCameraPosition,
} from '../src/utils/geometryMath.js'

describe('geometryMath', () => {
  it('computes Euclidean distance in Angstroms and midpoint', () => {
    const a = { x: 0, y: 0, z: 0 }
    const b = { x: 3, y: 4, z: 0 }
    assert.equal(computeDistance(a, b), 5)
    assert.deepEqual(computeMidpoint(a, b), { x: 1.5, y: 2, z: 0 })
  })

  it('computes bounding radius with minimum floor and fit distance', () => {
    assert.equal(computeBoundingRadius([]), 10)
    assert.equal(computeBoundingRadius([{ x: 1, y: 0, z: 0 }]), 6)
    assert.equal(computeBoundingRadius([{ x: 0, y: 12, z: 0 }]), 12)

    const dist = computeFitDistance([{ x: 10, y: 0, z: 0 }], 45, 1.18)
    assert.ok(dist > 25 && dist < 35)
  })

  it('returns unit-scaled camera positions for axis presets', () => {
    const posFront = getPresetCameraPosition('front', 40)
    assert.deepEqual(posFront, [0, 0, 40])

    const posLeft = getPresetCameraPosition('left', 30, { x: 1, y: 2, z: 3 })
    assert.deepEqual(posLeft, [-29, 2, 3])
  })
})
