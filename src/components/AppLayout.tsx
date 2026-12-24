import { LogOut, Menu, X } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { useMe } from '@/api/hooks/useAuth'
import type { User } from '@/api/types'
import { endSession } from '@/auth/session'
import { navItemsFor } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { useLiveUpdates } from '@/realtime/useLiveUpdates'
import { AvailabilitySwitch } from './AvailabilitySwitch'
import { LanguageSelect } from './LanguageSelect'
import { NotificationBell } from './NotificationBell'
import { Button } from './ui/button'

/** Frame for every page after login: a sidebar on large screens, a drawer on small ones. */
export function AppLayout() {
  const { data: user } = useMe()
  return user ? <Layout user={user} /> : null
}

function Layout({ user }: { user: User }) {
  const { t } = useTranslation()
  const drawer = useRef<HTMLDialogElement>(null)
  useLiveUpdates(user)

  const closeDrawer = () => drawer.current?.close()

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-line bg-surface lg:block">
        <div className="relative min-h-full">
          <div className="absolute top-2 right-2">
            <NotificationBell />
          </div>
          <Sidebar user={user} />
        </div>
      </aside>

      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-surface px-2 py-1.5 lg:hidden">
        <Button
          variant="ghost"
          className="px-2.5"
          aria-label={t('nav.menu')}
          onClick={() => drawer.current?.showModal()}
        >
          <Menu aria-hidden />
        </Button>
        <p className="min-w-0 flex-1 truncate font-semibold">{user.companyName}</p>
        <NotificationBell />
      </header>

      {/* The native dialog keeps focus inside and closes with Escape */}
      <dialog
        ref={drawer}
        aria-label={t('nav.menu')}
        onClick={(event) => event.target === event.currentTarget && closeDrawer()}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface text-ink backdrop:bg-black/50 lg:hidden"
      >
        <div className="relative h-full">
          <Button
            variant="ghost"
            className="absolute top-2 right-2 px-2.5"
            aria-label={t('common.close')}
            onClick={closeDrawer}
          >
            <X aria-hidden />
          </Button>
          <Sidebar user={user} onNavigate={closeDrawer} />
        </div>
      </dialog>

      <main className="min-w-0 p-4 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

function Sidebar({ user, onNavigate }: { user: User; onNavigate?: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <div className="pr-12">
        <p className="text-sm text-muted">{t('app.name')}</p>
        <p className="text-lg font-semibold wrap-anywhere">{user.companyName}</p>
      </div>

      <nav aria-label={t('nav.menu')} className="grid gap-1">
        {navItemsFor(user.role).map(({ path, labelKey, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 hover:bg-brand-soft',
                isActive && 'bg-brand-soft font-semibold text-brand-strong',
              )
            }
          >
            <Icon aria-hidden className="size-5 shrink-0" />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto grid gap-3 border-t border-line pt-4">
        <div>
          <p className="font-medium wrap-anywhere">{user.fullName}</p>
          <p className="text-sm text-muted">{t(`roles.${user.role}`)}</p>
        </div>
        {user.role === 'AGENT' && <AvailabilitySwitch available={user.available} />}
        <LanguageSelect />
        <Button variant="outline" onClick={() => endSession()}>
          <LogOut aria-hidden className="size-4" />
          {t('nav.logout')}
        </Button>
      </div>
    </div>
  )
}
