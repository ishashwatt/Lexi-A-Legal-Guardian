"use client";

export default function AnalysisNav({ activeSection, onSectionChange, onExport, exportProgress }) {
  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'risks', label: 'Risks' },
    { id: 'clauses', label: 'Clauses' },
    { id: 'actions', label: 'Actions' },
    { id: 'timeline', label: 'Timeline' }
  ];

  return (
    <div className="flex justify-center w-full mb-8">
      <nav className="flex flex-wrap items-center justify-between gap-3 bg-[#F2E2C9] border border-[#045A38]/15 px-4 sm:px-6 py-3 rounded-3xl sm:rounded-full shadow-sm w-full max-w-4xl">
        <div className="flex items-center gap-2.5 pl-1">
          <img src="/logo.png" alt="Lexi" className="w-6 h-6 object-contain" />
          <span
            className="text-lg text-[#045A38] hidden sm:inline"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            Report
          </span>
        </div>

        <ul className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id}>
                <button
                  onClick={() => onSectionChange(section.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#045A38] text-[#F9EBD7]'
                      : 'text-[#045A38]/75 hover:text-[#045A38] hover:bg-[#F9EBD7]/70'
                  }`}
                >
                  {section.label}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          onClick={onExport}
          disabled={exportProgress?.isExporting}
          className="px-4 py-2 rounded-full bg-[#E34222] hover:bg-[#c93518] text-[#F9EBD7] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {exportProgress?.isExporting
            ? `${exportProgress.progress}/${exportProgress.total}...`
            : 'Export Report'}
        </button>
      </nav>
    </div>
  );
}
