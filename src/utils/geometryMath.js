export const CAMERA_PRESETS = {
  front: { label: 'Front', dir: [0, 0, 1] },
  back: { label: 'Back', dir: [0, 0, -1] },
  right: { label: 'Right', dir: [1, 0, 0] },
  left: { label: 'Left', dir: [-1, 0, 0] },
  top: { label: 'Top', dir: [0, 1, 0.001] },
  isometric: { label: 'Iso', dir: [0.577, 0.577, 0.577] },
}

export function computeDistance(a, b) {
  if (!a || !b) return 0
  const dx = a.x - b.x
  const dy = a.y - b.y
  const dz = a.z - b.z
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

export function computeMidpoint(a, b) {
  if (!a || !b) return { x: 0, y: 0, z: 0 }
  return {
    x: (a.x + b.x) * 0.5,
    y: (a.y + b.y) * 0.5,
    z: (a.z + b.z) * 0.5,
  }
}

export function computeBoundingRadius(atoms) {
  if (!atoms || atoms.length === 0) return 10
  let maxR2 = 0
  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i]
    const r2 = a.x * a.x + a.y * a.y + a.z * a.z
    if (r2 > maxR2) maxR2 = r2
  }
  return Math.max(Math.sqrt(maxR2), 6)
}

export function computeFitDistance(atoms, fovDeg = 45, padding = 1.18) {
  if (!atoms || atoms.length === 0) return 50
  const radius = computeBoundingRadius(atoms)
  const halfFovRad = ((fovDeg / 2) * Math.PI) / 180
  return (radius / Math.sin(halfFovRad)) * padding
}

export function getPresetCameraPosition(presetKey, distance, target = { x: 0, y: 0, z: 0 }) {
  const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.front
  const [dx, dy, dz] = preset.dir
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1
  return [
    target.x + (dx / len) * distance,
    target.y + (dy / len) * distance,
    target.z + (dz / len) * distance,
  ]
}
