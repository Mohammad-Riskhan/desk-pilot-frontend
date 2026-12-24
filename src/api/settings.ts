import { api } from './axios'

export interface CompanySettings {
  companyName: string
  /** False turns off all AI features for this company */
  aiEnabled: boolean
}

export const getSettings = () => api.get<CompanySettings>('/settings').then((res) => res.data)

export const saveSettings = (settings: CompanySettings) =>
  api.put<CompanySettings>('/settings', settings).then((res) => res.data)
