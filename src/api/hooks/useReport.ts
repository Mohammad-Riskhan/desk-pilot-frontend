import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getReport, type ReportFilter } from '@/api/reports'

export const useReport = (filter: ReportFilter) =>
  useQuery({
    queryKey: ['report', filter],
    queryFn: () => getReport(filter),
    placeholderData: keepPreviousData,
  })
