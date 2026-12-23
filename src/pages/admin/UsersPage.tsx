import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategories } from '@/api/hooks/useCategories'
import { useUsers } from '@/api/hooks/useUsers'
import type { UserListItem } from '@/api/types'
import type { UserGroup } from '@/api/users'
import { ChoiceButtons } from '@/components/ChoiceButtons'
import { PageHeader } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { QueryState } from '@/components/QueryState'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { useDebounced } from '@/lib/useDebounced'
import { StaffDialog } from './StaffDialog'

const groups: { value: UserGroup; labelKey: string }[] = [
  { value: 'STAFF', labelKey: 'users.filterStaff' },
  { value: 'CUSTOMERS', labelKey: 'users.filterCustomers' },
]

export function UsersPage() {
  const { t } = useTranslation()
  const [group, setGroup] = useState<UserGroup>('STAFF')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<UserListItem | 'new' | null>(null)
  const search = useDebounced(searchText)
  const users = useUsers({ group, search, page })
  const categories = useCategories()

  function categoryNames(user: UserListItem) {
    if (!categories.data) return ''
    if (user.categoryIds.length === 0) return t('users.allCategories')
    return categories.data
      .filter((category) => user.categoryIds.includes(category.id))
      .map((category) => category.name)
      .join(', ')
  }

  return (
    <>
      <PageHeader
        title={t('users.title')}
        subtitle={t('users.subtitle')}
        action={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden className="size-4" />
            {t('users.add')}
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <ChoiceButtons
          options={groups.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
          value={group}
          onChange={(value) => {
            setGroup(value)
            setPage(0)
          }}
        />
        <div className="w-full sm:w-72">
          <TextField
            label={t('users.search')}
            type="search"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value)
              setPage(0)
            }}
          />
        </div>
      </div>

      {!users.data ? (
        <QueryState query={users} />
      ) : users.data.items.length === 0 ? (
        <p>{t('users.empty')}</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {users.data.items.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-3 p-4">
                <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 md:grid-cols-2">
                  <div className="min-w-0">
                    <p className="font-medium wrap-anywhere">{user.fullName}</p>
                    <p className="text-sm text-muted wrap-anywhere">{user.email}</p>
                  </div>
                  <div className="min-w-0">
                    <p>{t(`roles.${user.role}`)}</p>
                    {user.role === 'AGENT' && (
                      <p className="text-sm text-muted wrap-anywhere">{categoryNames(user)}</p>
                    )}
                  </div>
                </div>
                {/* Always present, so the columns line up in rows without a button */}
                <div className="flex shrink-0 justify-end md:min-w-32">
                  {(user.role === 'AGENT' || user.role === 'TEAM_LEADER') && (
                    <Button
                      variant="outline"
                      aria-label={`${t('common.edit')}: ${user.fullName}`}
                      onClick={() => setEditing(user)}
                    >
                      <Pencil aria-hidden className="size-4" />
                      <span className="hidden sm:inline">{t('common.edit')}</span>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={users.data.totalPages} onChange={setPage} />
        </>
      )}

      {editing && (
        <StaffDialog user={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </>
  )
}
