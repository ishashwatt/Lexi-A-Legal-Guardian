"use client";

export default function ActionItems({ actionItems = [], negotiationPoints = [] }) {
  const validActionItems = actionItems.filter(item => item && item.action);
  const validNegotiationPoints = negotiationPoints.filter(point => point && typeof point === 'string');

  const getPriorityBadge = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-[#E34222] text-[#F9EBD7]';
      case 'medium':
        return 'bg-amber-600 text-[#F9EBD7]';
      case 'low':
        return 'bg-[#045A38] text-[#F9EBD7]';
      default:
        return 'bg-[#045A38]/20 text-[#045A38]';
    }
  };

  return (
    <div className="space-y-6">
      {validActionItems.length === 0 ? (
        <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 text-center text-sm">
          No specific action items were flagged for this document.
        </div>
      ) : (
        <div className="grid gap-4">
          {validActionItems.map((item, index) => (
            <div
              key={index}
              className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-5 border border-[#045A38]/15 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <h5 className="text-base font-bold text-[#045A38]">{item.action}</h5>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${getPriorityBadge(item.priority)}`}>
                  {item.priority || 'Normal'} Priority
                </span>
              </div>
              {item.reason && (
                <p className="text-xs text-[#045A38]/80 leading-relaxed">{item.reason}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {validNegotiationPoints.length > 0 && (
        <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15 space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-[0.14em] text-[#045A38]">
            Key Negotiation Points
          </h4>
          <ul className="space-y-2">
            {validNegotiationPoints.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[#045A38]/85 bg-[#F2E2C9]/70 p-3 rounded-xl"
              >
                <span className="font-bold text-[#E34222]">{idx + 1}.</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
