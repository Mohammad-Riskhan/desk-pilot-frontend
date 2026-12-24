import { api } from './axios'

export interface ThreadSummary {
  problem: string
  stepsTaken: string
  nextStep: string
}

export const draftReply = (ticketId: string) =>
  api.post<{ text: string }>(`/tickets/${ticketId}/ai/draft`).then((res) => res.data.text)

export const summarize = (ticketId: string) =>
  api.post<ThreadSummary>(`/tickets/${ticketId}/ai/summary`).then((res) => res.data)
