import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategories } from '@/api/hooks/useCategories'
import { useUsers } from '@/api/hooks/useUsers'
import type { UserListItem } from '@/api/types'
import type { UserGroup } from '@/api/users'
import { PageHeader } from '@/components/PageHeader'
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
        <div className="flex flex-wrap gap-2">
          {groups.map(({ value, labelKey }) => (
            <Button
              key={value}
              variant={group === value ? 'primary' : 'outline'}
              aria-pressed={group === value}
              onClick={() => {
                setGroup(value)
                setPage(0)
              }}
            >
              {t(labelKey)}
            </Button>
          ))}
        </div>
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
          {users.data.totalPages > 1 && (
            <nav aria-label={t('common.pages')} className="mt-4 flex items-center justify-center gap-4">
              <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
                {t('common.previous')}
              </Button>
              <p>{t('common.pageOf', { page: page + 1, total: users.data.totalPages })}</p>
              <Button
                variant="outline"
                disabled={page + 1 >= users.data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                {t('common.next')}
              </Button>
            </nav>
          )}
        </>
      )}

      {editing && (
        <StaffDialog user={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </>
  )
}
