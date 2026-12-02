"use client";

import { useState } from "react";

export default function DocumentHeatmap({ clauses = [], totalPages = 10 }) {
  const [selectedSeverity, setSelectedSeverity] = useState('all');

  const counts = {
    critical: clauses.filter(c => c.severity === 'critical').length,
    warning: clauses.filter(c => c.severity === 'warning').length,
    safe: clauses.filter(c => c.severity === 'safe').length
  };

  const filteredClauses =
    selectedSeverity === 'all'
      ? clauses
      : clauses.filter(c => c.severity === selectedSeverity);

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'critical':
        return { label: 'Critical', cls: 'bg-[#E34222] text-[#F9EBD7]', border: 'border-[#E34222]/35' };
      case 'warning':
        return { label: 'Caution', cls: 'bg-amber-600 text-[#F9EBD7]', border: 'border-amber-600/35' };
      case 'safe':
        return { label: 'Safe', cls: 'bg-[#045A38] text-[#F9EBD7]', border: 'border-[#045A38]/25' };
      default:
        return { label: 'Standard', cls: 'bg-[#045A38]/20 text-[#045A38]', border: 'border-[#045A38]/15' };
    }
  };

  return (
    <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="text-lg font-bold text-[#045A38]">Clause Risk Distribution</h4>
          <p className="text-xs text-[#045A38]/70">
            Showing {filteredClauses.length} of {clauses.length} reviewed clauses across ~{totalPages} pages
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${clauses.length})` },
            { id: 'critical', label: `Critical (${counts.critical})` },
            { id: 'warning', label: `Caution (${counts.warning})` },
            { id: 'safe', label: `Safe (${counts.safe})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedSeverity(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedSeverity === tab.id
                  ? 'bg-[#045A38] text-[#F9EBD7]'
                  : 'bg-[#F2E2C9] text-[#045A38]/80 hover:bg-[#045A38]/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredClauses.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#F2E2C9]/70 text-center text-sm text-[#045A38]/70">
          No clauses match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClauses.map((clause, index) => {
            const badge = getSeverityBadge(clause.severity);
            return (
              <div
                key={clause.id || index}
                className={`p-4 rounded-xl bg-[#F2E2C9]/65 border ${badge.border} space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-bold text-sm text-[#045A38]">{clause.title || `Clause ${index + 1}`}</h5>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                {clause.location && (
                  <p className="text-[11px] font-medium text-[#045A38]/60">
                    Location: {clause.location}
                  </p>
                )}
                <p className="text-xs text-[#045A38]/85 leading-relaxed">
                  {clause.description}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
