import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createStaff, getUsers, updateStaff, type UserFilter } from '@/api/users'

export const useUsers = (filter: UserFilter) =>
  useQuery({
    queryKey: ['users', filter],
    queryFn: () => getUsers(filter),
    placeholderData: keepPreviousData,
  })

function useRefreshUsers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['users'] })
}

export const useCreateStaff = () =>
  useMutation({ mutationFn: createStaff, onSuccess: useRefreshUsers() })

export const useUpdateStaff = () =>
  useMutation({ mutationFn: updateStaff, onSuccess: useRefreshUsers() })
