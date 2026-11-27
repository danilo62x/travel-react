import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBookingStore } from '@/stores/booking'
import { useTravelStore } from '@/stores/travel'
import { useUiStore } from '@/stores/ui'
import { destinationBySlug } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import { TextField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import VoucherView from '@/components/travel/VoucherView'
import { BookingTypePill } from '@/components/travel/StatusPill'
import type { Booking } from '@/data/types'

export default function CheckoutPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('checkout.title'))
  const navigate = useNavigate()

  const draft = useBookingStore()
  const addBooking = useTravelStore((s) => s.addBooking)
  const destinations = useTravelStore((s) => s.destinations)
  const notify = useUiStore((s) => s.notifySuccess)

  const [confirmed, setConfirmed] = useState<{ booking: Booking; names: string[] } | null>(null)

  const dest = draft.destinationSlug ? destinationBySlug(destinations, draft.destinationSlug) : undefined

  const initialValues = useMemo(() => {
    const v: Record<string, string> = { cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' }
    for (let i = 0; i < draft.travelers; i++) {
      v[`name_${i}`] = ''
      v[`doc_${i}`] = ''
    }
    return v
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.travelers])

  const schema = useMemo(() => {
    const shape: Record<string, Yup.AnySchema> = {
      cardName: Yup.string().required(),
      cardNumber: Yup.string().min(12).required(),
      cardExpiry: Yup.string().required(),
      cardCvv: Yup.string().min(3).max(4).required(),
    }
    for (let i = 0; i < draft.travelers; i++) {
      shape[`name_${i}`] = Yup.string().required()
      shape[`doc_${i}`] = Yup.string().required()
    }
    return Yup.object(shape)
  }, [draft.travelers])

  if (!draft.type && !confirmed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="ticket"
          title={t('checkout.empty')}
          action={
            <Link to="/buscar" className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
              {t('checkout.startSearch')}
            </Link>
          }
        />
      </div>
    )
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="check-circle" size={32} />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-heading">{t('checkout.confirmedTitle')}</h1>
          <p className="mt-2 text-sm text-muted">{t('checkout.confirmedSubtitle')}</p>
        </div>
        <div className="mt-8">
          <VoucherView booking={confirmed.booking} travelerNames={confirmed.names} />
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/minhas-viagens" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            {t('checkout.viewTrips')}
          </Link>
          <Link to="/" className="flex h-11 items-center justify-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('checkout.backHome')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading">{t('checkout.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('checkout.subtitle')}</p>

      <Formik
        initialValues={initialValues}
        validationSchema={schema}
        onSubmit={(values) => {
          const names = Array.from({ length: draft.travelers }, (_, i) => values[`name_${i}`])
          const booking = addBooking({
            type: draft.type!,
            clientId: 1,
            refSlug: draft.refSlug,
            title: draft.title,
            destinationSlug: draft.destinationSlug,
            startDate: draft.startDate,
            endDate: draft.endDate,
            travelers: draft.travelers,
            status: 'confirmada',
            total: draft.total,
            paid: draft.total,
          })
          draft.confirm(booking.code)
          notify(t('checkout.success'))
          setConfirmed({ booking, names })
          draft.reset()
        }}
      >
        {({ isSubmitting }) => (
          <Form className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-8">
              {/* Travelers */}
              <section className="surface-card rounded-2xl border p-6">
                <h2 className="text-base font-semibold text-heading">{t('checkout.travelersData')}</h2>
                <div className="mt-5 space-y-6">
                  {Array.from({ length: draft.travelers }, (_, i) => (
                    <div key={i}>
                      <p className="mb-3 text-sm font-medium text-muted">{t('checkout.traveler', { n: i + 1 })}</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField name={`name_${i}`} label={t('checkout.fullName')} placeholder="Marina Alves" />
                        <TextField name={`doc_${i}`} label={t('checkout.document')} placeholder="000.000.000-00" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Payment */}
              <section className="surface-card rounded-2xl border p-6">
                <h2 className="flex items-center gap-2 text-base font-semibold text-heading">
                  <IconBase name="credit-card" size={18} /> {t('checkout.payment')}
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField name="cardName" label={t('checkout.cardName')} placeholder="MARINA ALVES" />
                  </div>
                  <div className="sm:col-span-2">
                    <TextField name="cardNumber" label={t('checkout.cardNumber')} placeholder="0000 0000 0000 0000" inputMode="numeric" />
                  </div>
                  <TextField name="cardExpiry" label={t('checkout.cardExpiry')} placeholder="MM/AA" />
                  <TextField name="cardCvv" label={t('checkout.cardCvv')} placeholder="123" inputMode="numeric" />
                </div>
              </section>
            </div>

            {/* Summary */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="surface-card rounded-2xl border p-6 shadow-theme-md">
                <h2 className="text-base font-semibold text-heading">{t('checkout.summary')}</h2>
                <div className="mt-4 flex items-start gap-3 border-b border-themed pb-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={draft.type === 'voo' ? 'plane' : draft.type === 'hotel' ? 'hotel' : 'luggage'} size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-heading">{draft.title}</p>
                    {dest && <p className="text-xs text-muted">{dest.city}, {dest.country}</p>}
                    <div className="mt-1"><BookingTypePill type={draft.type!} /></div>
                  </div>
                </div>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">{t('voucher.start')}</dt><dd className="text-heading">{formatDate(draft.startDate, lang)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">{t('voucher.end')}</dt><dd className="text-heading">{formatDate(draft.endDate, lang)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">{t('checkout.unitPrice')}</dt><dd className="text-heading">{formatCurrency(draft.unitPrice, lang)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">{t('checkout.travelers')}</dt><dd className="text-heading">{draft.travelers}</dd></div>
                </dl>
                <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
                  <span className="text-sm font-medium text-muted">{t('checkout.total')}</span>
                  <span className="text-xl font-bold text-brand-600 dark:text-brand-400">{formatCurrency(draft.total, lang)}</span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
                >
                  {isSubmitting ? t('checkout.processing') : <><IconBase name="lock" size={16} /> {t('checkout.confirm')}</>}
                </button>
              </div>
            </aside>
          </Form>
        )}
      </Formik>
    </div>
  )
}
