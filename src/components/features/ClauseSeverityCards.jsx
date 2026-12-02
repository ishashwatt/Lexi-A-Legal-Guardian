"use client";

import { useState } from "react";

export default function ClauseSeverityCards({ clauses = [] }) {
  const [expandedCards, setExpandedCards] = useState({});

  const toggleCard = (key) => {
    setExpandedCards(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getSeverityConfig = (severity) => {
    switch (severity) {
      case 'critical':
        return {
          badge: 'bg-[#E34222] text-[#F9EBD7]',
          border: 'border-[#E34222]/35',
          titleColor: 'text-[#E34222]',
          label: 'Critical Risk'
        };
      case 'warning':
        return {
          badge: 'bg-amber-600 text-[#F9EBD7]',
          border: 'border-amber-600/35',
          titleColor: 'text-amber-700',
          label: 'Needs Review'
        };
      case 'safe':
        return {
          badge: 'bg-[#045A38] text-[#F9EBD7]',
          border: 'border-[#045A38]/25',
          titleColor: 'text-[#045A38]',
          label: 'Generally Safe'
        };
      default:
        return {
          badge: 'bg-[#045A38]/20 text-[#045A38]',
          border: 'border-[#045A38]/15',
          titleColor: 'text-[#045A38]',
          label: 'Standard'
        };
    }
  };

  const groups = [
    { key: 'critical', title: 'Critical Risk Clauses', items: clauses.filter(c => c.severity === 'critical') },
    { key: 'warning', title: 'Clauses Needing Review', items: clauses.filter(c => c.severity === 'warning') },
    { key: 'safe', title: 'Generally Safe Clauses', items: clauses.filter(c => c.severity === 'safe') }
  ].filter(g => g.items.length > 0);

  if (clauses.length === 0) {
    return (
      <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-8 text-center border border-[#045A38]/15">
        <p className="text-sm font-medium text-[#045A38]/75">No flagged clauses found in this document.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.key} className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-[0.15em] text-[#F9EBD7]/85">
            {group.title} ({group.items.length})
          </h4>

          <div className="grid gap-4">
            {group.items.map((clause, index) => {
              const cardKey = `${group.key}-${clause.id || index}`;
              const isExpanded = !!expandedCards[cardKey];
              const config = getSeverityConfig(clause.severity);

              return (
                <div
                  key={cardKey}
                  className={`bg-[#F9EBD7] text-[#045A38] rounded-2xl p-5 border ${config.border} space-y-3`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${config.badge}`}>
                          {config.label}
                        </span>
                        {clause.category && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F2E2C9] text-[#045A38] text-[11px] font-medium">
                            {clause.category}
                          </span>
                        )}
                        {clause.negotiable && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#045A38]/10 text-[#045A38] text-[11px] font-semibold">
                            Negotiable
                          </span>
                        )}
                      </div>
                      <h5 className={`text-base font-bold ${config.titleColor}`}>
                        {clause.title}
                      </h5>
                      {clause.location && (
                        <p className="text-xs text-[#045A38]/60 mt-0.5">Location: {clause.location}</p>
                      )}
                    </div>

                    <button
                      onClick={() => toggleCard(cardKey)}
                      className="px-3.5 py-1.5 rounded-full bg-[#F2E2C9] hover:bg-[#045A38] text-[#045A38] hover:text-[#F9EBD7] text-xs font-semibold transition-colors"
                    >
                      {isExpanded ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>

                  <p className="text-sm text-[#045A38]/85 leading-relaxed">
                    {clause.description}
                  </p>

                  {clause.recommendation && (
                    <div className="p-3.5 rounded-xl bg-[#F2E2C9] border border-[#045A38]/12">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#045A38]/70 mb-1">
                        Recommendation
                      </p>
                      <p className="text-xs text-[#045A38] leading-relaxed">{clause.recommendation}</p>
                    </div>
                  )}

                  {isExpanded && clause.fullText && (
                    <div className="p-3.5 rounded-xl bg-white/80 border border-[#045A38]/12">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#045A38]/60 mb-1">
                        Document Excerpt
                      </p>
                      <p className="text-xs text-[#045A38]/80 leading-relaxed">
                        &ldquo;{clause.fullText}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
