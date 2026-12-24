import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useMe } from '@/api/hooks/useAuth'
import { useSaveSettings, useSettings } from '@/api/hooks/useSettings'
import type { CompanySettings } from '@/api/settings'
import { PageHeader } from '@/components/PageHeader'
import { QueryState } from '@/components/QueryState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { requiredText } from '@/lib/validation'

export function SettingsPage() {
  const { t } = useTranslation()
  const settings = useSettings()
  return (
    <div className="max-w-2xl">
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      {settings.data ? <SettingsForm settings={settings.data} /> : <QueryState query={settings} />}
    </div>
  )
}

const schema = z.object({ companyName: requiredText, aiEnabled: z.boolean() })

function SettingsForm({ settings }: { settings: CompanySettings }) {
  const { t } = useTranslation()
  const { data: user } = useMe()
  const save = useSaveSettings()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings,
  })
  const submit = handleSubmit((values) =>
    save.mutate(values, { onSuccess: () => toast.success(t('settings.saved')) }),
  )

  return (
    <form
      noValidate
      className="grid gap-5 rounded-lg border border-line bg-surface p-4"
      onSubmit={submit}
    >
      {save.isError && <Alert tone="danger">{t(errorKeys(save.error))}</Alert>}
      <TextField
        label={t('signup.companyName')}
        maxLength={100}
        error={formState.errors.companyName?.message}
        {...register('companyName')}
      />
      <div>
        <p className="font-medium">{t('settings.companyCode')}</p>
        <p className="text-lg wrap-anywhere">{user?.companyCode}</p>
        <p className="text-sm text-muted">{t('settings.companyCodeHint')}</p>
      </div>
      <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1">
        <input
          type="checkbox"
          className="mt-0.5 size-5 accent-brand"
          {...register('aiEnabled')}
        />
        <span className="font-medium">{t('settings.ai')}</span>
        <span className="col-start-2 text-sm text-muted">{t('settings.aiHint')}</span>
      </label>
      <Button type="submit" className="justify-self-start" disabled={save.isPending}>
        {save.isPending ? t('common.saving') : t('common.save')}
      </Button>
    </form>
  )
}
