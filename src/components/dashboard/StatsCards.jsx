'use client';

export default function StatsCards({ stats }) {
  const cards = [
    {
      num: '01',
      label: 'Documents Uploaded',
      value: stats?.totalUploaded || 0
    },
    {
      num: '02',
      label: 'Documents Analyzed',
      value: stats?.totalAnalyzed || 0
    },
    {
      num: '03',
      label: 'Documents Drafted',
      value: stats?.totalDrafted || 0
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
      {cards.map((card) => (
        <div
          key={card.num}
          className="rounded-3xl bg-[#F2E2C9]/75 border border-[#045A38]/12 p-6 sm:p-7 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#045A38]/65">
              {card.label}
            </span>
            <span className="text-xs font-bold tracking-widest text-[#E34222]">
              {card.num}
            </span>
          </div>
          <p
            className="text-4xl sm:text-5xl text-[#045A38]"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
