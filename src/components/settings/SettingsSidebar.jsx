'use client';

import { useLanguage } from '../../context/LanguageContext';

export default function SettingsSidebar({ activeSection, onSectionChange }) {
  const { t } = useLanguage();

  const sections = [
    { id: 'account', num: '01', label: t('settings.sections.account') || 'Account' },
    { id: 'privacy', num: '02', label: t('settings.sections.privacy') || 'Privacy & Data' },
    { id: 'language', num: '03', label: t('settings.sections.language') || 'Language' },
    { id: 'storage', num: '04', label: t('settings.sections.storage') || 'Storage' }
  ];

  return (
    <div className="w-full lg:w-64 mb-4 lg:mb-0">
      <div className="bg-[#F2E2C9] border border-[#045A38]/12 rounded-3xl p-2.5 sticky top-24 space-y-1">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              onClick={() => onSectionChange(section.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 text-left ${
                isActive
                  ? 'bg-[#045A38] text-[#F9EBD7] font-semibold'
                  : 'text-[#045A38]/75 hover:bg-[#F9EBD7] hover:text-[#045A38]'
              }`}
            >
              <span className={`text-xs font-bold ${isActive ? 'text-[#E34222]' : 'text-[#E34222]/80'}`}>
                {section.num}
              </span>
              <span className="text-sm">{section.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
