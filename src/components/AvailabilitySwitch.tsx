import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { errorKeys } from '@/api/axios'
import { useSetAvailable } from '@/api/hooks/useAuth'

/** Agents turn this off when they don't want new tickets. */
export function AvailabilitySwitch({ available }: { available: boolean }) {
  const { t } = useTranslation()
  const save = useSetAvailable()
  return (
    <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1">
      <input
        type="checkbox"
        className="mt-0.5 size-5 accent-brand"
        checked={available}
        disabled={save.isPending}
        onChange={(event) =>
          save.mutate(event.target.checked, { onError: (error) => toast.error(t(errorKeys(error))) })
        }
      />
      <span className="font-medium">{t('nav.available')}</span>
      <span className="col-start-2 text-sm text-muted">{t('nav.availabilityHint')}</span>
    </label>
  )
}
