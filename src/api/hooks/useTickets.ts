import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addMessage,
  changeTicket,
  createTicket,
  decideSuggestion,
  getAgents,
  getMessages,
  getTicket,
  getTickets,
  rateTicket,
  type NewMessageInput,
  type TicketChange,
  type TicketFilter,
} from '@/api/tickets'
import type { Rating } from '@/api/types'

// Every ticket query starts with 'tickets', so one call refreshes lists, details and threads.

export const useTickets = (filter: TicketFilter) =>
  useQuery({
    queryKey: ['tickets', 'list', filter],
    queryFn: () => getTickets(filter),
    placeholderData: keepPreviousData,
  })

export const useTicket = (id: string) =>
  useQuery({ queryKey: ['tickets', 'detail', id], queryFn: () => getTicket(id) })

export const useMessages = (ticketId: string) =>
  useQuery({ queryKey: ['tickets', 'messages', ticketId], queryFn: () => getMessages(ticketId) })

/** Agents that a ticket can be assigned to. Team leaders and admins only. */
export const useAgents = (enabled = true) =>
  useQuery({ queryKey: ['agents'], queryFn: getAgents, enabled })

function useRefreshTickets() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['tickets'] })
}

export const useCreateTicket = () =>
  useMutation({ mutationFn: createTicket, onSuccess: useRefreshTickets() })

/** Refreshes after an error too, because the ticket may have been changed by someone else. */
export const useChangeTicket = (id: string) =>
  useMutation({
    mutationFn: (change: TicketChange) => changeTicket(id, change),
    onSettled: useRefreshTickets(),
  })

export const useRateTicket = (id: string) =>
  useMutation({
    mutationFn: (rating: Rating) => rateTicket(id, rating),
    onSettled: useRefreshTickets(),
  })

/** Accepts or ignores the AI suggestion. */
export const useDecideSuggestion = (id: string) =>
  useMutation({
    mutationFn: (accept: boolean) => decideSuggestion(id, accept),
    onSettled: useRefreshTickets(),
  })

export function useAddMessage(ticketId: string) {
  const refresh = useRefreshTickets()
  return useMutation({
    mutationFn: (input: NewMessageInput) => addMessage(ticketId, input),
    // Not awaited: the form must clear at once, before the user types the next message
    onSuccess: () => void refresh(),
  })
}
