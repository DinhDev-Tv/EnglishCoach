export default function TenseTimeline({ variant = 'present-simple', compact = false }) {
  const height = compact ? 52 : 76;
  const axisY = compact ? 28 : 40;
  const nowX = 160;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 320 ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={`Timeline for ${variant}`}
      >
        <defs>
          <marker id={`arrow-${variant}-${compact ? 'c' : 'f'}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#94a3b8" />
          </marker>
        </defs>

        {/* Horizontal Time Axis */}
        <line
          x1="12"
          y1={axisY}
          x2="306"
          y2={axisY}
          stroke="#cbd5e1"
          strokeWidth="2"
          markerEnd={`url(#arrow-${variant}-${compact ? 'c' : 'f'})`}
        />

        {/* NOW vertical marker */}
        <line
          x1={nowX}
          y1={axisY - 14}
          x2={nowX}
          y2={axisY + 14}
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />

        {!compact && (
          <>
            <text x="26" y={axisY + 26} fontSize="10" fill="#64748b" fontWeight="600">
              Quá khứ
            </text>
            <text x={nowX} y={axisY + 26} fontSize="10" fill="#4f46e5" fontWeight="700" textAnchor="middle">
              HIỆN TẠI
            </text>
            <text x="292" y={axisY + 26} fontSize="10" fill="#64748b" fontWeight="600" textAnchor="end">
              Tương lai
            </text>
          </>
        )}

        {/* Tense-specific visuals */}
        {variant === 'present-simple' && (
          <g fill="#4f46e5">
            {[65, 110, 160, 210, 255].map((x) => (
              <circle key={x} cx={x} cy={axisY} r={x === 160 ? 5.5 : 4} opacity={x === 160 ? 1 : 0.7} />
            ))}
          </g>
        )}

        {variant === 'present-continuous' && (
          <g>
            <rect x="128" y={axisY - 10} width="64" height="20" rx="10" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
            <circle cx={nowX} cy={axisY} r="4.5" fill="#4f46e5" />
          </g>
        )}

        {variant === 'past-simple' && (
          <g>
            <circle cx="88" cy={axisY} r="6.5" fill="#0ea5e9" />
            <circle cx="88" cy={axisY} r="10" fill="none" stroke="#0ea5e9" strokeWidth="1.5" opacity="0.45" />
          </g>
        )}

        {variant === 'present-perfect' && (
          <g>
            <line x1="84" y1={axisY} x2={nowX} y2={axisY} stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
            <circle cx="84" cy={axisY} r="4.5" fill="#10b981" />
            <circle cx={nowX} cy={axisY} r="6" fill="#059669" />
          </g>
        )}

        {(variant === 'future-simple' || variant === 'future-simple-going-to') && (
          <g>
            <circle cx="234" cy={axisY} r="6.5" fill="#8b5cf6" />
            <path d={`M ${nowX + 4} ${axisY - 6} Q 198 ${axisY - 22} 230 ${axisY - 8}`} fill="none" stroke="#8b5cf6" strokeWidth="1.8" strokeDasharray="3 2" />
          </g>
        )}

        {variant === 'past-continuous' && (
          <g>
            <rect x="52" y={axisY - 9} width="76" height="18" rx="9" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <circle cx="96" cy={axisY} r="4" fill="#ef4444" />
          </g>
        )}

        {variant === 'present-perfect-continuous' && (
          <g>
            <path
              d={`M 74 ${axisY} Q 86 ${axisY - 10} 98 ${axisY} T 122 ${axisY} T 146 ${axisY} T ${nowX} ${axisY}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
            />
            <circle cx={nowX} cy={axisY} r="5.5" fill="#059669" />
          </g>
        )}

        {variant === 'past-perfect' && (
          <g>
            <circle cx="54" cy={axisY} r="6" fill="#0369a1" />
            <circle cx="110" cy={axisY} r="4.5" fill="#94a3b8" />
            <path d={`M 58 ${axisY - 8} Q 82 ${axisY - 20} 106 ${axisY - 8}`} fill="none" stroke="#0369a1" strokeWidth="1.5" />
          </g>
        )}

        {variant === 'future-continuous' && (
          <g>
            <rect x="200" y={axisY - 9} width="68" height="18" rx="9" fill="#f3e8ff" stroke="#7c3aed" strokeWidth="2" />
            <circle cx="234" cy={axisY} r="4" fill="#7c3aed" />
          </g>
        )}

        {variant === 'past-perfect-continuous' && (
          <g>
            <line x1="42" y1={axisY} x2="108" y2={axisY} stroke="#0284c7" strokeWidth="4" strokeDasharray="5 3" />
            <circle cx="110" cy={axisY} r="5" fill="#0f172a" />
          </g>
        )}

        {variant === 'future-perfect' && (
          <g>
            <line x1={nowX} y1={axisY} x2="250" y2={axisY} stroke="#7c3aed" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="250" cy={axisY} r="6" fill="#6d28d9" />
          </g>
        )}

        {variant === 'future-perfect-continuous' && (
          <g>
            <path
              d={`M ${nowX} ${axisY} Q 178 ${axisY - 10} 196 ${axisY} T 232 ${axisY} T 264 ${axisY}`}
              fill="none"
              stroke="#7c3aed"
              strokeWidth="3"
            />
            <circle cx="264" cy={axisY} r="5.5" fill="#5b21b6" />
          </g>
        )}
      </svg>
    </div>
  );
}
