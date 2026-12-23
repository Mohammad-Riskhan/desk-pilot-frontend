import { useTranslation } from 'react-i18next'
import { languages } from '@/i18n'

export function LanguageSelect() {
  const { t, i18n } = useTranslation()
  return (
    <select
      aria-label={t('lang.label')}
      value={i18n.resolvedLanguage}
      onChange={(event) => i18n.changeLanguage(event.target.value)}
      className="min-h-11 rounded-md border border-field bg-surface px-3 text-ink"
    >
      {languages.map((language) => (
        <option key={language} value={language} lang={language}>
          {t(`lang.${language}`)}
        </option>
      ))}
    </select>
  )
}
