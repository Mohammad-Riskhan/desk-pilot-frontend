import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSlaTargets, saveSlaTargets } from '@/api/sla'

export const useSlaTargets = () => useQuery({ queryKey: ['sla-targets'], queryFn: getSlaTargets })

export function useSaveSlaTargets() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSlaTargets,
    onSuccess: (targets) => queryClient.setQueryData(['sla-targets'], targets),
  })
}
