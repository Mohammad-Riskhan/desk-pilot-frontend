import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getNotifications, markNotificationsRead } from '@/api/notifications'

export const useNotifications = () =>
  useQuery({ queryKey: ['notifications'], queryFn: getNotifications })

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

/** Marks a ticket's notifications as read while the user has the ticket open. */
export function useReadTicketNotifications(ticketId: string) {
  const { data } = useNotifications()
  const { mutate } = useMarkNotificationsRead()
  const hasUnread = !!data?.items.some((item) => item.ticketId === ticketId && !item.read)
  useEffect(() => {
    if (hasUnread) mutate(ticketId)
  }, [hasUnread, ticketId, mutate])
}
