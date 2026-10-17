export function LatticeSchematic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 220"
      fill="none"
      className="w-full h-full object-cover"
    >
      <defs>
        <pattern id="mol-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="220" fill="url(#mol-grid)" />
      {/* Smooth C-alpha spline */}
      <path
        d="M40 160 C 120 40, 200 190, 290 85 C 370 0, 450 185, 535 75 C 570 35, 600 65, 615 90"
        stroke="var(--color-accent, #4ade80)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      {/* Secondary ribbon highlight */}
      <path
        d="M40 172 C 120 52, 200 202, 290 97 C 370 12, 450 197, 535 87"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {/* Instanced atom nodes */}
      {[
        [105, 102, 11, '#3050F8'],
        [165, 116, 13, '#909090'],
        [235, 136, 10, '#FF0D0D'],
        [290, 85, 14, '#4ade80'],
        [355, 58, 12, '#909090'],
        [425, 132, 11, '#f59e0b'],
        [485, 124, 13, '#f43f5e'],
        [535, 75, 12, '#38bdf8'],
      ].map(([cx, cy, r, fill], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy} r={r + 5} fill={fill} fillOpacity="0.14" />
          <circle cx={cx} cy={cy} r={r} fill={fill} fillOpacity="0.88" />
          <circle cx={cx - r * 0.28} cy={cy - r * 0.28} r={r * 0.24} fill="#ffffff" fillOpacity="0.55" />
        </g>
      ))}
    </svg>
  )
}

export function SpecimenSchematic({ type = 'helix' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 180"
      fill="none"
      className="w-full h-full bg-[#F5F4F0] dark:bg-[#101013] text-[#111111] dark:text-white"
    >
      <defs>
        <pattern id={`spec-grid-${type}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="280" height="180" fill={`url(#spec-grid-${type})`} />

      {type === 'dna' && (
        <g>
          <path d="M35 45 C 95 140, 185 40, 245 135" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
          <path d="M35 135 C 95 40, 185 140, 245 45" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" />
          {[65, 105, 140, 175, 215].map((x) => (
            <line key={x} x1={x} y1="62" x2={x} y2="118" stroke="currentColor" strokeOpacity="0.24" strokeWidth="2" />
          ))}
        </g>
      )}

      {type === 'tetramer' && (
        <g>
          {[
            [95, 65, '#4ade80'],
            [185, 65, '#60a5fa'],
            [95, 118, '#f472b6'],
            [185, 118, '#fb923c'],
          ].map(([cx, cy, color], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="26" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" />
              <circle cx={cx} cy={cy} r="6" fill={color} />
            </g>
          ))}
          <path d="M121 65H159M121 118H159M95 91V92M185 91V92" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        </g>
      )}

      {type === 'barrel' && (
        <g>
          <ellipse cx="140" cy="48" rx="46" ry="14" stroke="#4ade80" strokeWidth="2.5" fill="#4ade80" fillOpacity="0.08" />
          <ellipse cx="140" cy="132" rx="46" ry="14" stroke="#4ade80" strokeWidth="2.5" fill="#4ade80" fillOpacity="0.08" />
          {[98, 116, 134, 152, 170, 182].map((x) => (
            <line key={x} x1={x} y1="54" x2={x} y2="128" stroke="#f59e0b" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />
          ))}
          <circle cx="140" cy="90" r="10" fill="#4ade80" />
        </g>
      )}

      {type === 'ligand' && (
        <g>
          <path d="M35 125 Q 90 35, 145 95 T 245 65" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="140,68 164,82 164,108 140,122 116,108 116,82" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="2.5" />
          <circle cx="140" cy="95" r="7" fill="#10b981" />
          <line x1="164" y1="95" x2="205" y2="95" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="208" cy="95" r="5" fill="#38bdf8" />
        </g>
      )}

      {(type === 'helix' || type === 'interface' || type === 'sheet' || type === 'beta') && (
        <g>
          <path
            d="M32 124 C 72 42, 108 146, 146 66 C 180 12, 212 138, 250 64"
            stroke="#f43f5e"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.88"
          />
          <path
            d="M48 136 L 122 136 L 138 118 L 212 118"
            stroke="#f59e0b"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
          />
          {[68, 146, 218].map((cx, i) => (
            <circle key={cx} cx={cx} cy={[84, 66, 98][i]} r="6" fill="var(--color-accent, #4ade80)" />
          ))}
        </g>
      )}
    </svg>
  )
}
