import { cn } from './utils'

export const starValues = [1, 2, 3, 4, 5]

export const starClass = (filled: boolean) =>
  cn('size-7', filled ? 'fill-amber-400 text-amber-600' : 'text-field')
