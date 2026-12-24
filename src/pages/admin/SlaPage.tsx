import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useSaveSlaTargets, useSlaTargets } from '@/api/hooks/useSla'
import type { SlaTarget } from '@/api/sla'
import { priorities } from '@/api/types'
import { PageHeader } from '@/components/PageHeader'
import { QueryState } from '@/components/QueryState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'

export function SlaPage() {
  const { t } = useTranslation()
  const targets = useSlaTargets()
  return (
    <div className="max-w-2xl">
      <PageHeader title={t('sla.title')} subtitle={t('sla.subtitle')} />
      {targets.data ? <SlaForm targets={targets.data} /> : <QueryState query={targets} />}
    </div>
  )
}

// The API has the same limits
const minutes = z
  .int('validation.minutes')
  .min(1, 'validation.minutes')
  .max(43200, 'validation.minutes')

const schema = z.object({
  targets: z.array(
    z
      .object({
        priority: z.enum(priorities),
        firstResponseMinutes: minutes,
        resolutionMinutes: minutes,
      })
      .refine((target) => target.resolutionMinutes >= target.firstResponseMinutes, {
        path: ['resolutionMinutes'],
        message: 'sla.invalid',
      }),
  ),
})

function SlaForm({ targets }: { targets: SlaTarget[] }) {
  const { t } = useTranslation()
  const save = useSaveSlaTargets()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { targets },
  })
  const submit = handleSubmit((values) =>
    save.mutate(values.targets, { onSuccess: () => toast.success(t('sla.saved')) }),
  )

  return (
    <form noValidate className="grid gap-4" onSubmit={submit}>
      {save.isError && <Alert tone="danger">{t(errorKeys(save.error))}</Alert>}
      {targets.map(({ priority }, index) => (
        <fieldset key={priority} className="rounded-lg border border-line bg-surface p-4">
          <legend className="px-1 font-semibold">{t(`priority.${priority}`)}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {(['firstResponseMinutes', 'resolutionMinutes'] as const).map((field) => (
              <TextField
                key={field}
                label={t(`sla.${field}`)}
                type="number"
                min={1}
                max={43200}
                error={formState.errors.targets?.[index]?.[field]?.message}
                {...register(`targets.${index}.${field}`, { valueAsNumber: true })}
              />
            ))}
          </div>
        </fieldset>
      ))}
      <Button type="submit" className="justify-self-start" disabled={save.isPending}>
        {save.isPending ? t('common.saving') : t('common.save')}
      </Button>
    </form>
  )
}
