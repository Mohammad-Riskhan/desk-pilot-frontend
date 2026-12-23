import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useCategories, useSaveCategory } from '@/api/hooks/useCategories'
import { priorities, type Category } from '@/api/types'
import { FormActions } from '@/components/FormActions'
import { PageHeader } from '@/components/PageHeader'
import { QueryState } from '@/components/QueryState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { SelectField } from '@/components/ui/select-field'
import { TextField } from '@/components/ui/text-field'
import { requiredText } from '@/lib/validation'

export function CategoriesPage() {
  const { t } = useTranslation()
  const categories = useCategories()
  const [editing, setEditing] = useState<Category | 'new' | null>(null)

  return (
    <>
      <PageHeader
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
        action={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden className="size-4" />
            {t('categories.add')}
          </Button>
        }
      />

      {!categories.data ? (
        <QueryState query={categories} />
      ) : categories.data.length === 0 ? (
        <p>{t('categories.empty')}</p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {categories.data.map((category) => (
            <li key={category.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-medium wrap-anywhere">{category.name}</p>
                <p className="text-sm text-muted">
                  {t('categories.defaultPriority')}: {t(`priority.${category.defaultPriority}`)}
                </p>
              </div>
              <Button
                variant="outline"
                aria-label={`${t('common.edit')}: ${category.name}`}
                onClick={() => setEditing(category)}
              >
                <Pencil aria-hidden className="size-4" />
                <span className="hidden sm:inline">{t('common.edit')}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <CategoryDialog
          category={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

const schema = z.object({ name: requiredText, defaultPriority: z.enum(priorities) })

function CategoryDialog({ category, onClose }: { category?: Category; onClose: () => void }) {
  const { t } = useTranslation()
  const save = useSaveCategory()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      defaultPriority: category?.defaultPriority ?? 'MEDIUM',
    },
  })

  const submit = handleSubmit((input) =>
    save.mutate(
      { id: category?.id, input },
      {
        onSuccess: () => {
          toast.success(t('categories.saved'))
          onClose()
        },
      },
    ),
  )

  return (
    <Dialog title={category ? t('categories.edit') : t('categories.add')} onClose={onClose}>
      <form noValidate className="grid gap-4" onSubmit={submit}>
        {save.isError && <Alert tone="danger">{t(errorKeys(save.error))}</Alert>}
        <TextField
          label={t('categories.name')}
          maxLength={100}
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <SelectField
          label={t('categories.defaultPriority')}
          options={priorities.map((value) => ({ value, label: t(`priority.${value}`) }))}
          {...register('defaultPriority')}
        />
        <FormActions saving={save.isPending} onCancel={onClose} />
      </form>
    </Dialog>
  )
}
