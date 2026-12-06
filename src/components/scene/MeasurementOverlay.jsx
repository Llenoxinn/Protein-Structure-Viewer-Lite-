import { Line, Html } from '@react-three/drei'
import { computeMidpoint } from '../../utils/geometryMath'

export default function MeasurementOverlay({
  measurements = [],
  pendingAtom = null,
  selectedAtom = null,
  highlightedPos = null,
}) {
  return (
    <group>
      {/* Selected atom glowing halo */}
      {selectedAtom && (
        <mesh position={[selectedAtom.x, selectedAtom.y, selectedAtom.z]}>
          <sphereGeometry args={[0.72, 18, 18]} />
          <meshBasicMaterial color="#4ade80" wireframe transparent opacity={0.8} />
        </mesh>
      )}

      {/* Sequence strip hovered residue highlight */}
      {highlightedPos && (
        <mesh position={[highlightedPos.x, highlightedPos.y, highlightedPos.z]}>
          <sphereGeometry args={[0.95, 16, 16]} />
          <meshBasicMaterial color="#f59e0b" wireframe transparent opacity={0.85} />
        </mesh>
      )}

      {/* Measure mode first-click anchor */}
      {pendingAtom && (
        <group position={[pendingAtom.x, pendingAtom.y, pendingAtom.z]}>
          <mesh>
            <sphereGeometry args={[0.42, 16, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <Html center distanceFactor={28} style={{ pointerEvents: 'none' }}>
            <div className="px-1.5 py-0.5 rounded bg-[#0D0D0F]/90 border border-sky-400/60 font-mono text-[10px] text-sky-300 whitespace-nowrap shadow">
              {pendingAtom.resName} {pendingAtom.resSeq}:{pendingAtom.name}
            </div>
          </Html>
        </group>
      )}

      {/* Completed Angstrom distance measurements */}
      {measurements.map((m) => {
        const mid = computeMidpoint(m.atomA, m.atomB)
        return (
          <group key={m.id}>
            <Line
              points={[
                [m.atomA.x, m.atomA.y, m.atomA.z],
                [m.atomB.x, m.atomB.y, m.atomB.z],
              ]}
              color="#38bdf8"
              lineWidth={2}
              dashed
              dashSize={0.45}
              gapSize={0.25}
            />
            <mesh position={[m.atomA.x, m.atomA.y, m.atomA.z]}>
              <sphereGeometry args={[0.28, 12, 12]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[m.atomB.x, m.atomB.y, m.atomB.z]}>
              <sphereGeometry args={[0.28, 12, 12]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <Html position={[mid.x, mid.y, mid.z]} center style={{ pointerEvents: 'none' }}>
              <div className="px-2 py-0.5 rounded-md bg-[#0D0D0F]/90 border border-sky-400/50 font-mono text-[11px] font-medium tabular-nums text-sky-200 whitespace-nowrap shadow-lg">
                {m.distance.toFixed(2)} Å
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}
