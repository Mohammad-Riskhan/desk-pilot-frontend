import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useCategories } from '@/api/hooks/useCategories'
import { useCreateStaff, useUpdateStaff } from '@/api/hooks/useUsers'
import type { UserListItem } from '@/api/types'
import { staffRoles } from '@/api/users'
import { FormActions } from '@/components/FormActions'
import { Alert } from '@/components/ui/alert'
import { Dialog } from '@/components/ui/dialog'
import { SelectField } from '@/components/ui/select-field'
import { TextField } from '@/components/ui/text-field'
import { email, newPassword, requiredText } from '@/lib/validation'

const createSchema = z.object({
  fullName: requiredText,
  email,
  password: newPassword,
  role: z.enum(staffRoles),
  categoryIds: z.array(z.string()),
})

// Email and password are not part of the form when an account is changed
const editSchema = createSchema.extend({ email: z.string(), password: z.string() })

/** Adds a staff member, or changes the given one. */
export function StaffDialog({ user, onClose }: { user?: UserListItem; onClose: () => void }) {
  const { t } = useTranslation()
  const categories = useCategories()
  const create = useCreateStaff()
  const update = useUpdateStaff()
  const save = user ? update : create
  const { register, handleSubmit, control, formState } = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(user ? editSchema : createSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: '',
      password: '',
      role: user?.role === 'TEAM_LEADER' ? 'TEAM_LEADER' : 'AGENT',
      categoryIds: user?.categoryIds ?? [],
    },
  })
  const { errors } = formState
  const role = useWatch({ control, name: 'role' })

  const submit = handleSubmit(({ email, password, ...input }) => {
    const onSuccess = () => {
      toast.success(user ? t('users.updated') : t('users.created'))
      onClose()
    }
    if (user) update.mutate({ id: user.id, input }, { onSuccess })
    else create.mutate({ ...input, email, password }, { onSuccess })
  })

  return (
    <Dialog title={user ? t('users.edit') : t('users.add')} onClose={onClose}>
      <form noValidate className="grid gap-4" onSubmit={submit}>
        {save.isError && <Alert tone="danger">{t(errorKeys(save.error))}</Alert>}
        <TextField
          label={t('users.name')}
          autoComplete="off"
          maxLength={100}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        {!user && (
          <>
            <TextField
              label={t('users.email')}
              type="email"
              autoComplete="off"
              maxLength={255}
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField
              label={t('users.initialPassword')}
              hint={t('users.initialPasswordHint')}
              autoComplete="off"
              maxLength={72}
              error={errors.password?.message}
              {...register('password')}
            />
          </>
        )}
        <SelectField
          label={t('users.role')}
          options={staffRoles.map((value) => ({ value, label: t(`roles.${value}`) }))}
          {...register('role')}
        />
        {role === 'AGENT' && categories.data && categories.data.length > 0 && (
          <fieldset>
            <legend className="font-medium">{t('users.categories')}</legend>
            <p className="text-sm text-muted">{t('users.categoriesHint')}</p>
            <div className="mt-1">
              {categories.data.map((category) => (
                <label key={category.id} className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    value={category.id}
                    className="size-5 shrink-0 accent-brand"
                    {...register('categoryIds')}
                  />
                  <span className="min-w-0 wrap-anywhere">{category.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <FormActions saving={save.isPending} onCancel={onClose} />
      </form>
    </Dialog>
  )
}
