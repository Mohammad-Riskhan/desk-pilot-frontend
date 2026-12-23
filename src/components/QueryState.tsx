import { useTranslation } from 'react-i18next'
import { errorKeys } from '@/api/axios'
import { Alert } from './ui/alert'
import { Button } from './ui/button'

/** What a page shows while its data loads or after loading failed. */
export function QueryState({ query }: { query: { error: Error | null; refetch: () => unknown } }) {
  const { t } = useTranslation()
  if (!query.error) return <p role="status">{t('common.loading')}</p>
  return (
    <div className="grid justify-items-start gap-3">
      <Alert tone="danger">{t(errorKeys(query.error))}</Alert>
      <Button variant="outline" onClick={() => query.refetch()}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
