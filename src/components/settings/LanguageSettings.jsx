'use client';

import { useLanguage } from '../../context/LanguageContext';

export default function LanguageSettings() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-[#F9EBD7] mb-1">
          {t('settings.language.title') || 'Language & Region'}
        </h2>
        <p className="text-[#F9EBD7]/70 text-sm">
          {t('settings.language.description') || 'Manage your interface language preferences.'}
        </p>
      </div>

      {/* Current Language */}
      <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-[#F9EBD7] font-semibold mb-1">
              {t('settings.language.currentLanguage') || 'Current Language'}
            </h3>
            <p className="text-[#F9EBD7]/70 text-sm">
              English (United States)
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#F9EBD7] text-[#045A38] text-xs font-semibold">
            Active
          </span>
        </div>
      </div>

      {/* Upcoming Languages Notice */}
      <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
        <h3 className="text-[#F9EBD7] font-semibold mb-1.5">
          More Languages Coming Soon
        </h3>
        <p className="text-[#F9EBD7]/75 text-sm leading-relaxed">
          English is currently the only supported language. We will introduce additional languages in upcoming versions of Lexi.
        </p>
      </div>
    </div>
  );
}
