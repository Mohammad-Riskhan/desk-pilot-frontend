import { useTranslation } from 'react-i18next'

/** Stands in for pages that are built in later steps. */
export function ComingSoonPage({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation()
  return (
    <>
      <h1 className="text-2xl font-semibold">{t(titleKey)}</h1>
      <p className="mt-2 text-muted">{t('common.comingSoon')}</p>
    </>
  )
}
