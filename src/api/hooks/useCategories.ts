import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCategories, saveCategory } from '@/api/categories'

export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: getCategories })

export function useSaveCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  })
}
