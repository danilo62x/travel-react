import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDate } from '@/lib/format'
import { destinationBySlug } from '@/data/query'
import { useTravelStore } from '@/stores/travel'
import IconBase from '@/components/ui/IconBase'
import { BookingTypePill } from './StatusPill'
import type { Booking } from '@/data/types'

interface Props {
  booking: Booking
  travelerNames?: string[]
}

export default function VoucherView({ booking: b, travelerNames }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const destinations = useTravelStore((s) => s.destinations)
  const dest = destinationBySlug(destinations, b.destinationSlug)

  return (
    <div className="surface-card overflow-hidden rounded-2xl border shadow-theme-lg">
      <div className="flex items-center justify-between bg-brand-500 px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <IconBase name="ticket" size={22} />
          </span>
          <div>
            <p className="text-xs uppercase tracking-wider opacity-80">{t('voucher.title')}</p>
            <p className="text-lg font-bold">{b.code}</p>
          </div>
        </div>
        <BookingTypePill type={b.type} />
      </div>

      <div className="space-y-5 p-6">
        <div>
          <h3 className="text-lg font-bold text-heading">{b.title}</h3>
          {dest && (
            <p className="flex items-center gap-1 text-sm text-muted">
              <IconBase name="map-pin" size={14} /> {dest.city}, {dest.country}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 border-y border-dashed border-themed py-4 sm:grid-cols-4">
          <Field icon="calendar" label={t('voucher.start')} value={formatDate(b.startDate, lang)} />
          <Field icon="calendar" label={t('voucher.end')} value={formatDate(b.endDate, lang)} />
          <Field icon="users" label={t('voucher.travelers')} value={String(b.travelers)} />
          <Field icon="check-circle" label={t('voucher.status')} value={t(`bookingStatuses.${b.status}`)} />
        </div>

        {travelerNames && travelerNames.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('voucher.travelerList')}</p>
            <ul className="space-y-1 text-sm text-body">
              {travelerNames.map((n, i) => (
                <li key={i} className="flex items-center gap-2">
                  <IconBase name="user" size={14} className="text-muted" /> {n}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 dark:bg-gray-900">
          <span className="text-sm font-medium text-muted">{t('voucher.total')}</span>
          <span className="text-xl font-bold text-heading">{formatCurrency(b.total, lang)}</span>
        </div>
      </div>
    </div>
  )
}

function Field({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <IconBase name={icon} size={16} className="mt-0.5 text-brand-500" />
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-semibold text-heading">{value}</p>
      </div>
    </div>
  )
}
