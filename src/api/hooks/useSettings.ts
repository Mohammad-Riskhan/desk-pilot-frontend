import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSettings, saveSettings } from '@/api/settings'

export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: getSettings })

export function useSaveSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (settings) => {
      queryClient.setQueryData(['settings'], settings)
      // The menu shows the company name, and tickets show the AI buttons
      void queryClient.invalidateQueries({ queryKey: ['me'] })
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}
