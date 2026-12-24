import { Client } from '@stomp/stompjs'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { api } from '@/api/axios'
import type { User } from '@/api/types'
import { getToken } from '@/auth/session'

interface LiveEvent {
  type: 'TICKET_CHANGED' | 'NOTIFICATION'
  ticketId: string
}

function socketUrl() {
  const url = new URL('/ws', api.defaults.baseURL)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.href
}

/** Listens for changes and reloads the matching data through the REST API, which checks permissions. */
export function useLiveUpdates({ id, tenantId, role }: User) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const refresh = (...queryKey: string[]) => void queryClient.invalidateQueries({ queryKey })

    const handle = ({ type, ticketId }: LiveEvent) => {
      if (type === 'NOTIFICATION') {
        refresh('notifications')
      } else {
        refresh('tickets', 'list')
        refresh('tickets', 'detail', ticketId)
        refresh('tickets', 'messages', ticketId)
      }
    }

    const topics = [`/topic/users/${id}`]
    if (role !== 'CUSTOMER') topics.push(`/topic/tenants/${tenantId}/staff`)

    const client = new Client({
      brokerURL: socketUrl(),
      connectHeaders: { Authorization: `Bearer ${getToken()}` },
      reconnectDelay: 5000,
      onConnect: () => {
        for (const topic of topics) {
          client.subscribe(topic, (message) => handle(JSON.parse(message.body) as LiveEvent))
        }
        // Something may have changed before the connection was ready or while it was lost
        refresh('tickets')
        refresh('notifications')
      },
    })
    client.activate()
    return () => void client.deactivate()
  }, [queryClient, id, tenantId, role])
}
