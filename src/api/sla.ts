import { api } from './axios'
import type { Priority } from './types'

export interface SlaTarget {
  priority: Priority
  firstResponseMinutes: number
  resolutionMinutes: number
}

export const getSlaTargets = () => api.get<SlaTarget[]>('/sla-targets').then((res) => res.data)

export const saveSlaTargets = (targets: SlaTarget[]) =>
  api.put<SlaTarget[]>('/sla-targets', { targets }).then((res) => res.data)
