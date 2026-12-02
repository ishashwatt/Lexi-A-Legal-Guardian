"use client";

export default function ComparativeCharts({ industryComparison, metadata }) {
  const getComparisonValue = (comparison) => {
    if (!comparison) return 50;
    const lower = comparison.toLowerCase();
    if (lower.includes('shorter') || lower.includes('below') || lower.includes('less')) return 35;
    if (lower.includes('longer') || lower.includes('above') || lower.includes('more')) return 75;
    return 50;
  };

  const metrics = [
    {
      label: 'Contract Length',
      value: getComparisonValue(industryComparison?.contractLength),
      comparison: industryComparison?.contractLength || 'Average length',
      yourValue: metadata?.pageCount || 5,
      industryAvg: 8,
      unit: ' pages'
    },
    {
      label: 'Complexity',
      value: getComparisonValue(industryComparison?.complexity),
      comparison: industryComparison?.complexity || 'Standard complexity',
      yourValue: 65,
      industryAvg: 70,
      unit: ' pts'
    },
    {
      label: 'Fairness Balance',
      value: getComparisonValue(industryComparison?.fairness),
      comparison: industryComparison?.fairness || 'Balanced terms',
      yourValue: 75,
      industryAvg: 60,
      unit: '%'
    }
  ];

  return (
    <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15 space-y-5">
      {metrics.map((metric) => (
        <div key={metric.label} className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h5 className="text-sm font-bold text-[#045A38]">{metric.label}</h5>
              <p className="text-xs text-[#045A38]/70">{metric.comparison}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#045A38]/75">
                Yours: <span className="font-bold text-[#045A38]">{metric.yourValue}{metric.unit}</span>
              </p>
              <p className="text-[11px] text-[#045A38]/60">
                Typical: {metric.industryAvg}{metric.unit}
              </p>
            </div>
          </div>

          <div className="relative h-3 bg-[#F2E2C9] rounded-full overflow-hidden border border-[#045A38]/15">
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#E34222] z-10"
              style={{ left: '50%' }}
              title="Industry Average"
            />
            <div
              className="h-full bg-[#045A38] rounded-full transition-all duration-500"
              style={{ width: `${metric.value}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-[#045A38]/60">
            <span>Below typical</span>
            <span>Typical</span>
            <span>Above typical</span>
          </div>
        </div>
      ))}
    </div>
  );
}
