import { api } from './axios'

export interface NotificationItem {
  id: string
  type: 'ASSIGNED' | 'REPLY' | 'SLA_WARNING' | 'ESCALATED'
  ticketId: string
  ticketKey: string
  subject: string
  read: boolean
  createdAt: string
}

/** The latest notifications, and how many are unread in total. */
export interface NotificationList {
  unreadCount: number
  items: NotificationItem[]
}

export const getNotifications = () =>
  api.get<NotificationList>('/notifications').then((res) => res.data)

/** Marks the notifications of one ticket as read, or all of them. */
export const markNotificationsRead = (ticketId?: string) =>
  api.post('/notifications/read', undefined, { params: { ticketId } })
