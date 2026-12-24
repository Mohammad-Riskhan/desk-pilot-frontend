import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMe, login, register, signUpCompany } from '@/api/auth'
import type { AuthResponse } from '@/api/types'
import { setAvailable } from '@/api/users'
import { startSession } from '@/auth/session'

const onSuccess = ({ token }: AuthResponse) => startSession(token)

export const useLogin = () => useMutation({ mutationFn: login, onSuccess })

export const useRegister = () => useMutation({ mutationFn: register, onSuccess })

export const useCompanySignUp = () => useMutation({ mutationFn: signUpCompany, onSuccess })

/** The logged-in user. */
export const useMe = () => useQuery({ queryKey: ['me'], queryFn: getMe, staleTime: Infinity })

export function useSetAvailable() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setAvailable,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  })
}
