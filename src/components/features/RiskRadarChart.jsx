"use client";

import { useState } from "react";

export default function RiskRadarChart({ riskCategories }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const categories = [
    { key: 'financial', label: 'Financial', value: riskCategories?.financial ?? 50 },
    { key: 'legal', label: 'Legal', value: riskCategories?.legal ?? 50 },
    { key: 'operational', label: 'Operational', value: riskCategories?.operational ?? 50 },
    { key: 'reputational', label: 'Reputational', value: riskCategories?.reputational ?? 50 },
    { key: 'compliance', label: 'Compliance', value: riskCategories?.compliance ?? 50 }
  ];

  const centerX = 150;
  const centerY = 150;
  const radius = 95;
  const angleStep = (2 * Math.PI) / categories.length;

  const points = categories.map((cat, index) => {
    const angle = index * angleStep - Math.PI / 2;
    const ratio = Math.max(0, Math.min(100, cat.value)) / 100;
    return {
      x: centerX + radius * ratio * Math.cos(angle),
      y: centerY + radius * ratio * Math.sin(angle),
      labelX: centerX + (radius + 32) * Math.cos(angle),
      labelY: centerY + (radius + 32) * Math.sin(angle),
      category: cat
    };
  });

  const pathData =
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  const getRiskBadge = (val) => {
    if (val >= 66) return { text: 'High', cls: 'bg-[#E34222] text-[#F9EBD7]' };
    if (val >= 33) return { text: 'Moderate', cls: 'bg-amber-600 text-[#F9EBD7]' };
    return { text: 'Low', cls: 'bg-[#045A38] text-[#F9EBD7]' };
  };

  return (
    <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Clean Radar SVG */}
        <div className="w-full max-w-xs mx-auto aspect-square">
          <svg viewBox="-40 -30 380 360" className="w-full h-full">
            {[25, 50, 75, 100].map((pct) => (
              <circle
                key={pct}
                cx={centerX}
                cy={centerY}
                r={(radius * pct) / 100}
                fill="none"
                stroke="#045A38"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
            ))}

            {categories.map((_, idx) => {
              const angle = idx * angleStep - Math.PI / 2;
              return (
                <line
                  key={idx}
                  x1={centerX}
                  y1={centerY}
                  x2={centerX + radius * Math.cos(angle)}
                  y2={centerY + radius * Math.sin(angle)}
                  stroke="#045A38"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                />
              );
            })}

            <path
              d={pathData}
              fill="#E34222"
              fillOpacity="0.22"
              stroke="#E34222"
              strokeWidth="2.5"
            />

            {points.map((p) => {
              const isHovered = hoveredKey === p.category.key;
              return (
                <g
                  key={p.category.key}
                  onMouseEnter={() => setHoveredKey(p.category.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6.5 : 5}
                    fill="#045A38"
                    stroke="#F9EBD7"
                    strokeWidth="2"
                  />
                  <text
                    x={p.labelX}
                    y={p.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#045A38"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {p.category.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Category Breakdown */}
        <div className="space-y-3">
          {categories.map((cat) => {
            const badge = getRiskBadge(cat.value);
            return (
              <div
                key={cat.key}
                onMouseEnter={() => setHoveredKey(cat.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={`p-3.5 rounded-xl border transition-colors ${
                  hoveredKey === cat.key
                    ? 'bg-[#F2E2C9] border-[#045A38]/30'
                    : 'bg-[#F2E2C9]/60 border-[#045A38]/10'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-[#045A38]">{cat.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}>
                      {badge.text}
                    </span>
                    <span className="text-xs font-bold text-[#045A38]">{cat.value}/100</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-[#045A38]/12 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      cat.value >= 66 ? 'bg-[#E34222]' : cat.value >= 33 ? 'bg-amber-600' : 'bg-[#045A38]'
                    }`}
                    style={{ width: `${cat.value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
