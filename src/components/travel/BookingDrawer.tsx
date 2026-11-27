import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useTravelStore } from '@/stores/travel'
import { useUiStore } from '@/stores/ui'
import { clientById, destinationBySlug } from '@/data/query'
import { formatCurrency, formatDate, daysBetween } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { BookingStatusPill, BookingTypePill } from './StatusPill'
import type { Booking, BookingStatus } from '@/data/types'

interface Props {
  booking: Booking | null
  onClose: () => void
}

const STATUSES: BookingStatus[] = ['confirmada', 'pendente', 'concluida', 'cancelada']

export default function BookingDrawer({ booking, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const clients = useTravelStore((s) => s.clients)
  const destinations = useTravelStore((s) => s.destinations)
  const setStatus = useTravelStore((s) => s.setBookingStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  useEffect(() => {
    if (!booking) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [booking, onClose])

  if (!booking) return null
  const client = clientById(clients, booking.clientId)
  const dest = destinationBySlug(destinations, booking.destinationSlug)
  const span = daysBetween(booking.startDate, booking.endDate)
  const balance = booking.total - booking.paid

  const Field = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800">
        <IconBase name={icon} size={16} />
      </span>
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-heading">{value}</p>
      </div>
    </div>
  )

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end bg-gray-900/50" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="surface-card flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">
        <header className="flex items-center justify-between border-b border-themed px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-heading">{booking.code}</h3>
            <div className="mt-1 flex items-center gap-2">
              <BookingStatusPill status={booking.status} />
              <BookingTypePill type={booking.type} />
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label={t('common.close')}>
            <IconBase name="x" size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <div>
            <h4 className="text-lg font-semibold text-heading">{booking.title}</h4>
            {dest && (
              <p className="flex items-center gap-1 text-sm text-muted">
                <IconBase name="map-pin" size={14} /> {dest.city}, {dest.country}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Avatar name={client?.name} size="lg" />
            <div>
              <p className="text-sm font-semibold text-heading">{client?.name}</p>
              <p className="text-sm text-muted">{client?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field icon="calendar" label={t('voucher.start')} value={formatDate(booking.startDate, lang)} />
            <Field icon="calendar" label={t('voucher.end')} value={formatDate(booking.endDate, lang)} />
            <Field icon="users" label={t('voucher.travelers')} value={String(booking.travelers)} />
            <Field icon="clock" label={t('bookings.duration')} value={t('packages.nights', { count: span })} />
          </div>

          <div className="rounded-xl border border-themed p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('bookings.billing')}</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">{t('bookings.total')}</span><span className="text-heading">{formatCurrency(booking.total, lang)}</span></div>
              <div className="flex justify-between"><span className="text-muted">{t('bookings.paid')}</span><span className="text-success-600">{formatCurrency(booking.paid, lang)}</span></div>
              <div className="flex justify-between border-t border-themed pt-1.5 font-semibold"><span className="text-heading">{t('bookings.balance')}</span><span className={balance > 0 ? 'text-error-600' : 'text-success-600'}>{formatCurrency(balance, lang)}</span></div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('bookings.changeStatus')}</p>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setStatus(booking.id, s); notify(t('bookings.statusUpdated')) }}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    booking.status === s ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  {t(`bookingStatuses.${s}`)}
                </button>
              ))}
            </div>
          </div>

          {client && client.tier === 'ouro' && (
            <Badge color="warning" icon="star">{t('bookings.vipClient')}</Badge>
          )}
        </div>
      </aside>
    </div>,
    document.body
  )
}
