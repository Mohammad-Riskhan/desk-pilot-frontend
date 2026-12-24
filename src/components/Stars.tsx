import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { starClass, starValues } from '@/lib/stars'
import { cn } from '@/lib/utils'

/** Shows a given rating. */
export function Stars({ count }: { count: number }) {
  const { t } = useTranslation()
  return (
    <span role="img" aria-label={t('rating.stars', { count })} className="flex">
      {starValues.map((value) => (
        <Star key={value} aria-hidden className={cn(starClass(value <= count), 'size-5')} />
      ))}
    </span>
  )
}
