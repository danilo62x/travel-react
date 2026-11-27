import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { TODAY } from '@/data/mock'
import { bookingsForClient, destinationBySlug, splitTrips } from '@/data/query'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import VoucherView from '@/components/travel/VoucherView'
import { BookingStatusPill, BookingTypePill } from '@/components/travel/StatusPill'
import ModalBase from '@/components/ui/ModalBase'
import type { Booking } from '@/data/types'

// Demo "logged in client" — Marina Alves (id 1) has several bookings in the mock.
const DEMO_CLIENT_ID = 1

export default function MyTripsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('myTrips.title'))
  const bookings = useTravelStore((s) => s.bookings)
  const destinations = useTravelStore((s) => s.destinations)
  const [voucher, setVoucher] = useState<Booking | null>(null)

  const { upcoming, past } = useMemo(() => {
    const list = bookingsForClient(bookings, DEMO_CLIENT_ID)
    return splitTrips(list, TODAY)
  }, [bookings])

  const TripCard = ({ b }: { b: Booking }) => {
    const dest = destinationBySlug(destinations, b.destinationSlug)
    return (
      <div className="surface-card flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase name={b.type === 'voo' ? 'plane' : b.type === 'hotel' ? 'hotel' : 'luggage'} size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-heading">{b.title}</p>
            <p className="flex items-center gap-1 text-xs text-muted">
              <IconBase name="map-pin" size={12} /> {dest ? `${dest.city}, ${dest.country}` : b.destinationSlug}
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatDate(b.startDate, lang)} — {formatDate(b.endDate, lang)} · {t('myTrips.code')} {b.code}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BookingTypePill type={b.type} />
          <BookingStatusPill status={b.status} />
          <button
            type="button"
            onClick={() => setVoucher(b)}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:border-brand-300"
          >
            <IconBase name="ticket" size={15} /> {t('myTrips.viewVoucher')}
          </button>
        </div>
      </div>
    )
  }

  const hasTrips = upcoming.length > 0 || past.length > 0

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('myTrips.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('myTrips.subtitle')}</p>

      {!hasTrips ? (
        <div className="mt-10">
          <EmptyState
            icon="luggage"
            title={t('myTrips.emptyTitle')}
            description={t('myTrips.emptyDesc')}
            action={
              <Link to="/pacotes" className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
                {t('myTrips.explore')}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-heading">{t('myTrips.upcoming')}</h2>
              <div className="space-y-4">
                {upcoming.map((b) => (
                  <TripCard key={b.id} b={b} />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-heading">{t('myTrips.past')}</h2>
              <div className="space-y-4">
                {past.map((b) => (
                  <TripCard key={b.id} b={b} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ModalBase open={voucher !== null} onClose={() => setVoucher(null)} size="lg">
        {voucher && <VoucherView booking={voucher} />}
      </ModalBase>
    </div>
  )
}
