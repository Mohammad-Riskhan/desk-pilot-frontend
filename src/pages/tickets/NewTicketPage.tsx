import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useMe } from '@/api/hooks/useAuth'
import { useCategories } from '@/api/hooks/useCategories'
import { useCreateTicket } from '@/api/hooks/useTickets'
import { FilePicker } from '@/components/FilePicker'
import { PageHeader } from '@/components/PageHeader'
import { QueryState } from '@/components/QueryState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { SelectField } from '@/components/ui/select-field'
import { TextAreaField, TextField } from '@/components/ui/text-field'
import { email, requiredText } from '@/lib/validation'

const staffSchema = z.object({
  customerEmail: email,
  subject: requiredText,
  categoryId: requiredText,
  description: requiredText,
})

// Customers create tickets for themselves, so they don't see the email field
const customerSchema = staffSchema.extend({ customerEmail: z.string() })

export function NewTicketPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: user } = useMe()
  const isStaff = user?.role !== 'CUSTOMER'
  const categories = useCategories()
  const create = useCreateTicket()
  const [files, setFiles] = useState<File[]>([])
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(isStaff ? staffSchema : customerSchema),
    defaultValues: { customerEmail: '', subject: '', categoryId: '', description: '' },
  })
  const { errors } = formState

  const submit = handleSubmit(({ customerEmail, ...values }) =>
    create.mutate(
      { ...values, customerEmail: isStaff ? customerEmail : undefined, files },
      {
        onSuccess: ({ ticket, assigneeId }) => {
          toast.success(t('tickets.createdToast', { key: ticket.key }))
          // Agents cannot open a ticket that was assigned to someone else
          const canOpen = user?.role !== 'AGENT' || !assigneeId || assigneeId === user.id
          navigate(canOpen ? `/tickets/${ticket.id}` : '/queue', { replace: true })
        },
      },
    ),
  )

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('tickets.newTitle')} />
      {!categories.data ? (
        <QueryState query={categories} />
      ) : categories.data.length === 0 ? (
        <p>{t('tickets.noCategories')}</p>
      ) : (
        <form noValidate className="grid gap-4" onSubmit={submit}>
          {create.isError && <Alert tone="danger">{t(errorKeys(create.error))}</Alert>}
          {isStaff && (
            <TextField
              label={t('tickets.customerEmail')}
              hint={t('tickets.customerEmailHint')}
              type="email"
              autoComplete="off"
              error={errors.customerEmail?.message}
              {...register('customerEmail')}
            />
          )}
          <TextField
            label={t('tickets.subject')}
            maxLength={200}
            error={errors.subject?.message}
            {...register('subject')}
          />
          <SelectField
            label={t('tickets.category')}
            placeholder={t('tickets.chooseCategory')}
            options={categories.data.map(({ id, name }) => ({ value: id, label: name }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />
          <TextAreaField
            label={t('tickets.description')}
            hint={t('tickets.descriptionHint')}
            rows={6}
            maxLength={10000}
            error={errors.description?.message}
            {...register('description')}
          />
          <FilePicker files={files} onChange={setFiles} />
          <Button type="submit" className="justify-self-start" disabled={create.isPending}>
            {create.isPending ? t('conversation.sending') : t('tickets.submit')}
          </Button>
        </form>
      )}
    </div>
  )
}
