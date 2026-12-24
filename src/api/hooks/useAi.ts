import { useMutation } from '@tanstack/react-query'
import { draftReply, summarize } from '@/api/ai'

// Mutations, not queries: every call costs money, so it only runs when someone clicks.

export const useDraftReply = (ticketId: string) =>
  useMutation({ mutationFn: () => draftReply(ticketId) })

export const useSummarize = (ticketId: string) =>
  useMutation({ mutationFn: () => summarize(ticketId) })
