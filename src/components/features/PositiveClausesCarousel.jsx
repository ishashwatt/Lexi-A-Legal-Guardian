"use client";

import { useState } from "react";

export default function PositiveClausesCarousel({ positiveProvisions = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (positiveProvisions.length === 0) {
    return (
      <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-8 border border-[#045A38]/15 text-center">
        <p className="text-sm font-semibold text-[#045A38]">No specific protective provisions highlighted</p>
        <p className="text-xs text-[#045A38]/70 mt-1">
          This does not necessarily mean the agreement is unfavorable.
        </p>
      </div>
    );
  }

  const current = positiveProvisions[currentIndex] || positiveProvisions[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + positiveProvisions.length) % positiveProvisions.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % positiveProvisions.length);
  };

  return (
    <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#045A38] text-[#F9EBD7] text-[11px] font-semibold mb-2">
            Protective Provision {currentIndex + 1} of {positiveProvisions.length}
          </span>
          <h4 className="text-lg font-bold text-[#045A38]">{current.title}</h4>
          {current.location && (
            <p className="text-xs text-[#045A38]/60 mt-0.5">Location: {current.location}</p>
          )}
        </div>

        {positiveProvisions.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handlePrev}
              className="px-3 py-1.5 rounded-full bg-[#F2E2C9] hover:bg-[#045A38] text-[#045A38] hover:text-[#F9EBD7] text-xs font-semibold transition-colors"
            >
              ← Prev
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-1.5 rounded-full bg-[#F2E2C9] hover:bg-[#045A38] text-[#045A38] hover:text-[#F9EBD7] text-xs font-semibold transition-colors"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      <p className="text-sm text-[#045A38]/85 leading-relaxed bg-[#F2E2C9]/70 p-4 rounded-xl">
        {current.benefit}
      </p>
    </div>
  );
}
