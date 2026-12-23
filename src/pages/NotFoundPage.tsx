import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <>
      <h1 className="text-2xl font-semibold">{t('common.notFound')}</h1>
      <Link to="/" className="mt-2 inline-block py-2 font-medium text-brand underline">
        {t('common.goHome')}
      </Link>
    </>
  )
}
