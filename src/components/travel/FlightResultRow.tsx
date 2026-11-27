import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { Flight } from '@/data/types'

interface Props {
  flight: Flight
  onSelect: (flight: Flight) => void
}

export default function FlightResultRow({ flight: f, onSelect }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const stopsLabel = f.stops === 0 ? t('flights.direct') : t('flights.stops', { count: f.stops })

  return (
    <div className="surface-card flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3 sm:w-44">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="plane" size={20} />
        </span>
        <div>
          <p className="text-sm font-semibold text-heading">{f.airline}</p>
          <p className="text-xs text-muted">{f.airlineCode} · {t(`cabins.${f.cabin}`)}</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-between gap-2">
        <div className="text-center">
          <p className="text-lg font-bold text-heading">{f.departTime}</p>
          <p className="text-xs text-muted">{f.originCode}</p>
        </div>
        <div className="flex flex-1 flex-col items-center px-2">
          <span className="text-xs text-muted">{formatDuration(f.durationMin)}</span>
          <div className="my-1 flex w-full items-center">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
            <span className="h-px flex-1 bg-gray-300 dark:bg-gray-600" />
            <IconBase name="plane" size={14} className="text-gray-400" />
            <span className="h-px flex-1 bg-gray-300 dark:bg-gray-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
          </div>
          <span className={`text-xs font-medium ${f.stops === 0 ? 'text-success-600' : 'text-muted'}`}>{stopsLabel}</span>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-heading">{f.arriveTime}</p>
          <p className="text-xs text-muted">{f.destinationCode}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-themed pt-3 sm:w-44 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="text-right">
          <p className="text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(f.price, lang)}</p>
          <p className="text-xs text-muted">{t(`baggage.${f.baggage}`)}</p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(f)}
          className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('flights.select')}
        </button>
      </div>
    </div>
  )
}
