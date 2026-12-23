import { useTranslation } from 'react-i18next'
import { Button } from './ui/button'

/** Previous and next buttons. Page numbers start at 0. Hidden when there is only one page. */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  const { t } = useTranslation()
  if (totalPages <= 1) return null
  return (
    <nav aria-label={t('common.pages')} className="mt-4 flex flex-wrap items-center justify-center gap-4">
      <Button variant="outline" disabled={page === 0} onClick={() => onChange(page - 1)}>
        {t('common.previous')}
      </Button>
      <p>{t('common.pageOf', { page: page + 1, total: totalPages })}</p>
      <Button variant="outline" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        {t('common.next')}
      </Button>
    </nav>
  )
}
