import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAuditLog, type AuditFilter } from '@/api/audit'

export const useAuditLog = (filter: AuditFilter) =>
  useQuery({
    queryKey: ['audit', filter],
    queryFn: () => getAuditLog(filter),
    placeholderData: keepPreviousData,
  })
