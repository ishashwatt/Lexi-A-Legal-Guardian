"use client";

import { useState } from "react";

export default function ObligationsTimeline({ obligations = [], keyDates = [] }) {
  const [filter, setFilter] = useState('all');

  const events = [
    ...obligations.map((o, idx) => ({
      id: `ob-${idx}`,
      type: 'obligation',
      title: o.obligation,
      party: o.party,
      date: o.dueDate || 'Ongoing',
      meta: o.frequency || 'Ongoing'
    })),
    ...keyDates.map((k, idx) => ({
      id: `kd-${idx}`,
      type: 'date',
      title: k.event,
      party: null,
      date: k.date || 'TBD',
      meta: k.type || 'Milestone'
    }))
  ];

  const filtered = events.filter((ev) => {
    if (filter === 'obligations') return ev.type === 'obligation';
    if (filter === 'dates') return ev.type === 'date';
    return true;
  });

  return (
    <div className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-6 border border-[#045A38]/15 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#045A38]/75">
          {obligations.length} obligation{obligations.length !== 1 ? 's' : ''} and {keyDates.length} key date{keyDates.length !== 1 ? 's' : ''}
        </p>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${events.length})` },
            { id: 'obligations', label: `Obligations (${obligations.length})` },
            { id: 'dates', label: `Key Dates (${keyDates.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#045A38] text-[#F9EBD7]'
                  : 'bg-[#F2E2C9] text-[#045A38]/80 hover:bg-[#045A38]/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#F2E2C9]/70 text-center text-sm text-[#045A38]/70">
          No obligations or dates found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-xl bg-[#F2E2C9]/65 border border-[#045A38]/12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      ev.type === 'obligation'
                        ? 'bg-[#045A38] text-[#F9EBD7]'
                        : 'bg-[#E34222] text-[#F9EBD7]'
                    }`}
                  >
                    {ev.type === 'obligation' ? 'Obligation' : 'Key Date'}
                  </span>
                  <span className="text-xs font-semibold text-[#045A38]/70">{ev.meta}</span>
                  {ev.party && (
                    <span className="text-xs text-[#045A38]/75">• {ev.party}</span>
                  )}
                </div>
                <p className="text-sm font-medium text-[#045A38]">{ev.title}</p>
              </div>

              <div className="shrink-0">
                <span className="inline-block px-3 py-1 rounded-full bg-[#F9EBD7] border border-[#045A38]/15 text-xs font-bold text-[#045A38]">
                  {ev.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
