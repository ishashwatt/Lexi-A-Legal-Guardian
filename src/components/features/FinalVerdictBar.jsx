"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function FinalVerdictBar({ finalVerdict, flaggedClauses = [] }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const criticalCount = flaggedClauses.filter(c => c.severity === 'critical').length;
  const warningCount = flaggedClauses.filter(c => c.severity === 'warning').length;
  const safeCount = flaggedClauses.filter(c => c.severity === 'safe').length;
  const total = criticalCount + warningCount + safeCount || 1;

  const segments = [
    {
      label: 'Critical',
      count: criticalCount,
      percentage: (criticalCount / total) * 100,
      color: 'bg-[#E34222]',
      textColor: 'text-[#E34222]'
    },
    {
      label: 'Caution',
      count: warningCount,
      percentage: (warningCount / total) * 100,
      color: 'bg-amber-600',
      textColor: 'text-amber-700'
    },
    {
      label: 'Safe',
      count: safeCount,
      percentage: (safeCount / total) * 100,
      color: 'bg-[#045A38]',
      textColor: 'text-[#045A38]'
    }
  ];

  const getRecommendationConfig = (recommendation) => {
    const recLower = recommendation?.toLowerCase() || '';

    if (recLower.includes('sign as-is') || recLower.includes('proceed')) {
      return {
        color: 'text-[#045A38]',
        bg: 'bg-[#045A38]/10',
        border: 'border-[#045A38]/25',
        badge: 'FAVORABLE'
      };
    }
    if (recLower.includes('avoid') || recLower.includes('reject')) {
      return {
        color: 'text-[#E34222]',
        bg: 'bg-[#E34222]/10',
        border: 'border-[#E34222]/30',
        badge: 'HIGH RISK'
      };
    }
    return {
      color: 'text-[#045A38]',
      bg: 'bg-[#F2E2C9]',
      border: 'border-[#045A38]/20',
      badge: 'REVIEW'
    };
  };

  const config = getRecommendationConfig(finalVerdict?.recommendation);

  return (
    <div className="space-y-6 bg-[#F2E2C9] border border-[#045A38]/15 rounded-3xl p-6 sm:p-8">
      {/* Compact Verdict Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`px-3.5 py-2 rounded-2xl border ${config.bg} ${config.border}`}>
            <span className={`text-xs font-bold tracking-wider uppercase ${config.color}`}>
              {config.badge}
            </span>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#045A38]/65 mb-0.5">
              Final Verdict
            </h3>
            <span className={`text-xl font-bold ${config.color}`}>
              {finalVerdict?.recommendation || 'Review Carefully'}
            </span>
          </div>
        </div>

        {/* Right side - Confidence */}
        {finalVerdict?.confidence && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-[#045A38]/65">AI Confidence</p>
              <p className="text-lg font-bold text-[#045A38]">{finalVerdict.confidence}%</p>
            </div>
            <div className="w-14 h-14 rounded-full border-4 border-[#045A38] bg-[#F9EBD7] flex items-center justify-center">
              <span className="text-xs font-bold text-[#045A38]">{finalVerdict.confidence}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Health Bar */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#045A38]/75">
          Risk Distribution
        </h4>

        <div className="relative h-12 bg-[#F9EBD7] rounded-2xl overflow-hidden border border-[#045A38]/15">
          <div className="absolute inset-0 flex">
            {segments.map((segment, index) => {
              if (segment.percentage === 0) return null;
              return (
                <motion.div
                  key={segment.label}
                  className={`relative ${segment.color} border-r border-[#F9EBD7]/40 last:border-r-0 flex items-center justify-center text-[#F9EBD7] font-bold text-sm`}
                  initial={{ width: 0 }}
                  animate={{ width: isVisible ? `${segment.percentage}%` : 0 }}
                  transition={{ delay: index * 0.15, duration: 0.5 }}
                >
                  {segment.percentage > 8 && <span>{segment.count}</span>}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-3">
          {segments.map((segment) => (
            <div
              key={segment.label}
              className="flex items-center gap-2 bg-[#F9EBD7] rounded-full px-3.5 py-1.5 border border-[#045A38]/15"
            >
              <div className={`w-2.5 h-2.5 ${segment.color} rounded-full`} />
              <div className="text-xs">
                <span className="text-[#045A38]/80 font-medium">{segment.label}</span>
                <span className={`ml-1.5 font-bold ${segment.textColor}`}>
                  {segment.count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Concerns */}
      {finalVerdict?.mainConcerns && finalVerdict.mainConcerns.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#E34222]">
            Top Concerns
          </h4>

          <div className="grid md:grid-cols-2 gap-3">
            {finalVerdict.mainConcerns.map((concern, index) => (
              <div
                key={index}
                className="bg-[#F9EBD7] rounded-xl p-3.5 border border-[#E34222]/25"
              >
                <p className="text-[#045A38] text-xs leading-relaxed">{concern}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Summary */}
      <div className="rounded-2xl bg-[#045A38] text-[#F9EBD7] p-5">
        <h5 className="text-sm font-bold text-[#F9EBD7] mb-1.5">Recommended Next Steps</h5>
        <p className="text-[#F9EBD7]/85 text-xs leading-relaxed">
          {criticalCount > 0 &&
            `We've identified ${criticalCount} critical issue${criticalCount !== 1 ? 's' : ''} that require immediate attention. `}
          {warningCount > 0 &&
            `There are ${warningCount} clause${warningCount !== 1 ? 's' : ''} that need careful review. `}
          {safeCount > 0 &&
            `${safeCount} clause${safeCount !== 1 ? 's are' : ' is'} generally favorable. `}
          {finalVerdict?.recommendation || 'Consult with legal counsel before proceeding.'}
        </p>
      </div>
    </div>
  );
}
