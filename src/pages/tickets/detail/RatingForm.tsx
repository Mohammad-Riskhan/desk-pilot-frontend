import { Star } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { errorKeys } from '@/api/axios'
import { useRateTicket } from '@/api/hooks/useTickets'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextAreaField } from '@/components/ui/text-field'
import { starClass, starValues } from '@/lib/stars'

/** For the customer of a resolved ticket. Sending a rating also closes the ticket. */
export function RatingForm({ ticketId }: { ticketId: string }) {
  const { t } = useTranslation()
  const rate = useRateTicket(ticketId)
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')

  function submit(event: SubmitEvent) {
    event.preventDefault()
    rate.mutate({ stars, comment }, { onSuccess: () => toast.success(t('rating.thanks')) })
  }

  return (
    <form
      onSubmit={submit}
      aria-label={t('rating.title')}
      className="mb-4 grid gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div>
        <h2 className="text-lg font-semibold">{t('rating.title')}</h2>
        <p className="text-muted">{t('rating.subtitle')}</p>
      </div>
      {rate.isError && <Alert tone="danger">{t(errorKeys(rate.error))}</Alert>}
      <fieldset className="flex">
        <legend className="sr-only">{t('rating.yourRating')}</legend>
        {starValues.map((value) => (
          <label
            key={value}
            className="cursor-pointer rounded-md p-2 has-focus-visible:outline-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name="stars"
              className="sr-only"
              value={value}
              checked={stars === value}
              onChange={() => setStars(value)}
            />
            <span className="sr-only">{t('rating.stars', { count: value })}</span>
            <Star aria-hidden className={starClass(value <= stars)} />
          </label>
        ))}
      </fieldset>
      <TextAreaField
        label={`${t('rating.comment')} (${t('common.optional')})`}
        rows={2}
        maxLength={1000}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" disabled={stars === 0 || rate.isPending}>
          {t('rating.submit')}
        </Button>
        <p className="text-sm text-muted">{t('rating.reopen')}</p>
      </div>
    </form>
  )
}
