import { Bell } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useMarkNotificationsRead, useNotifications } from '@/api/hooks/useNotifications'
import { useFormatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { QueryState } from './QueryState'
import { Button } from './ui/button'
import { Dialog } from './ui/dialog'

export function NotificationBell() {
  const { t } = useTranslation()
  const { data } = useNotifications()
  const [open, setOpen] = useState(false)
  const unread = data?.unreadCount ?? 0
  return (
    <>
      <Button
        variant="ghost"
        className="relative px-2.5"
        aria-label={unread ? `${t('notifications.open')} (${unread})` : t('notifications.open')}
        onClick={() => setOpen(true)}
      >
        <Bell aria-hidden />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-5 rounded-full bg-danger px-1 text-center text-xs leading-5 font-semibold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </Button>
      {open && <NotificationDialog onClose={() => setOpen(false)} />}
    </>
  )
}

function NotificationDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const formatTime = useFormatTime()
  const notifications = useNotifications()
  const markRead = useMarkNotificationsRead()

  return (
    <Dialog title={t('notifications.title')} onClose={onClose}>
      {!notifications.data ? (
        <QueryState query={notifications} />
      ) : notifications.data.items.length === 0 ? (
        <p>{t('notifications.empty')}</p>
      ) : (
        <div className="grid gap-3">
          {notifications.data.unreadCount > 0 && (
            <Button
              variant="outline"
              className="justify-self-start"
              disabled={markRead.isPending}
              onClick={() => markRead.mutate(undefined)}
            >
              {t('notifications.markAll')}
            </Button>
          )}
          <ul className="divide-y divide-line">
            {notifications.data.items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/tickets/${item.ticketId}`}
                  onClick={onClose}
                  className={cn(
                    'block rounded-md px-3 py-2.5 hover:bg-brand-soft',
                    item.read ? 'text-muted' : 'font-medium',
                  )}
                >
                  <p className="wrap-anywhere">
                    {t(`notifications.types.${item.type}`, { key: item.ticketKey })}
                  </p>
                  <p className="text-sm font-normal text-muted wrap-anywhere">
                    {item.subject} · {formatTime(item.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Dialog>
  )
}
