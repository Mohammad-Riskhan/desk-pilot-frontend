import { useTranslation } from 'react-i18next'
import { Navigate, Outlet } from 'react-router'
import { errorKeys } from '@/api/axios'
import { useMe } from '@/api/hooks/useAuth'
import type { Role } from '@/api/types'
import { Button } from '@/components/ui/button'
import { endSession, useToken } from './session'

/** Login and registration pages: logged-in users go to the app instead. */
export function PublicOnly() {
  return useToken() ? <Navigate to="/" replace /> : <Outlet />
}

/** Loads the current user before showing any page inside. */
export function RequireAuth() {
  const token = useToken()
  return token ? <LoadUser /> : <Navigate to="/login" replace />
}

function LoadUser() {
  const { t } = useTranslation()
  const me = useMe()

  if (me.isSuccess) return <Outlet />

  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-4 text-center">
      {me.isPending ? (
        <p role="status">{t('common.loading')}</p>
      ) : (
        <>
          <p role="alert">{t(errorKeys(me.error))}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => me.refetch()} disabled={me.isFetching}>
              {t('common.retry')}
            </Button>
            <Button variant="outline" onClick={() => endSession()}>
              {t('nav.logout')}
            </Button>
          </div>
        </>
      )}
    </main>
  )
}

/** Hides pages from other roles. The API checks permissions as well. */
export function RequireRole({ roles }: { roles: Role[] }) {
  const { t } = useTranslation()
  const { data: user } = useMe()
  if (user && roles.includes(user.role)) return <Outlet />
  return <p role="alert">{t('common.notAllowed')}</p>
}
