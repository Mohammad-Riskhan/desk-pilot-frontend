import { api } from './axios'
import type { AuthResponse, User } from './types'

export interface LoginInput {
  companyCode: string
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  fullName: string
}

export interface CompanySignUpInput extends RegisterInput {
  companyName: string
}

export const login = (input: LoginInput) =>
  api.post<AuthResponse>('/auth/login', input).then((res) => res.data)

export const register = (input: RegisterInput) =>
  api.post<AuthResponse>('/auth/register', input).then((res) => res.data)

export const signUpCompany = (input: CompanySignUpInput) =>
  api.post<AuthResponse>('/auth/company-signup', input).then((res) => res.data)

export const getMe = () => api.get<User>('/auth/me').then((res) => res.data)
