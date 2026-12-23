import { useTranslation } from 'react-i18next'
import { Button } from './ui/button'

/** Cancel and save buttons at the end of a dialog form. */
export function FormActions({ saving, onCancel }: { saving: boolean; onCancel: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="mt-2 flex flex-wrap justify-end gap-3">
      <Button variant="outline" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
      <Button type="submit" disabled={saving}>
        {saving ? t('common.saving') : t('common.save')}
      </Button>
    </div>
  )
}
