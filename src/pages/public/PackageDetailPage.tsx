import { useNavigate, useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { useSearchStore } from '@/stores/search'
import { useBookingStore } from '@/stores/booking'
import { packageBySlug, destinationBySlug } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import Gallery from '@/components/travel/Gallery'
import ItineraryTimeline from '@/components/travel/ItineraryTimeline'
import RatingStars from '@/components/travel/RatingStars'
import Breadcrumb from '@/components/ui/Breadcrumb'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const INCLUDE_ICON: Record<string, string> = {
  flight: 'plane', hotel: 'hotel', breakfast: 'coffee', transfer: 'car',
  tours: 'compass', insurance: 'shield-check', allInclusive: 'star',
}

export default function PackageDetailPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const packages = useTravelStore((s) => s.packages)
  const destinations = useTravelStore((s) => s.destinations)
  const ida = useSearchStore((s) => s.ida)
  const volta = useSearchStore((s) => s.volta)
  const viajantes = useSearchStore((s) => s.viajantes)
  const startDraft = useBookingStore((s) => s.start)

  const pkg = packageBySlug(packages, slug)
  usePageTitle(pkg?.title)

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="luggage"
          title={t('packages.notFound')}
          action={
            <Link to="/pacotes" className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
              {t('packages.backToPackages')}
            </Link>
          }
        />
      </div>
    )
  }

  const dest = destinationBySlug(destinations, pkg.destinationSlug)
  const hasOffer = pkg.oldPrice > pkg.price

  const reserve = () => {
    startDraft({
      type: 'pacote', refSlug: pkg.slug, title: pkg.title, destinationSlug: pkg.destinationSlug,
      startDate: ida, endDate: volta, travelers: viajantes, unitPrice: pkg.price, total: pkg.price * viajantes,
    })
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.packages'), href: '/pacotes', icon: 'luggage' },
          { label: pkg.title },
        ]}
      />

      <div className="mt-5">
        <Gallery seed={pkg.slug} count={pkg.photos} alt={pkg.title} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-sm text-muted">
            <IconBase name="map-pin" size={15} /> {dest ? `${dest.city}, ${dest.country}` : pkg.destinationSlug}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-heading sm:text-3xl">{pkg.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars value={pkg.rating} reviews={pkg.reviews} />
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <IconBase name="calendar" size={15} /> {t('packages.duration', { days: pkg.durationDays, nights: pkg.durationNights })}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-body">{dest?.description}</p>

          {/* Includes */}
          <section className="mt-8">
            <h2 className="text-lg font-semibold text-heading">{t('packages.includes')}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {pkg.includes.map((inc) => (
                <div key={inc} className="flex items-center gap-2.5 rounded-xl border border-themed p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15">
                    <IconBase name={INCLUDE_ICON[inc] ?? 'check'} size={16} />
                  </span>
                  <span className="text-sm font-medium text-body">{t(`includes.${inc}`)}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Itinerary */}
          <section className="mt-8">
            <h2 className="mb-5 text-lg font-semibold text-heading">{t('packages.itinerary')}</h2>
            <ItineraryTimeline itinerary={pkg.itinerary} />
          </section>
        </div>

        {/* Sticky booking card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card rounded-2xl border p-6 shadow-theme-md">
            {hasOffer && (
              <span className="mb-2 inline-block rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">
                {t('packages.offer')}
              </span>
            )}
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-brand-600 dark:text-brand-400">{formatCurrency(pkg.price, lang)}</span>
              <span className="pb-1 text-sm text-muted">{t('packages.perPerson')}</span>
            </div>
            {hasOffer && (
              <span className="text-sm text-muted line-through">{formatCurrency(pkg.oldPrice, lang)}</span>
            )}

            <div className="mt-5 space-y-3 border-y border-themed py-4 text-sm">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-muted"><IconBase name="calendar" size={14} /> {t('packages.duration', { days: pkg.durationDays, nights: pkg.durationNights })}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-muted"><IconBase name="users" size={14} /> {t('search.travelerCount', { count: viajantes })}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted">{t('voucher.total')}</span>
              <span className="text-lg font-bold text-heading">{formatCurrency(pkg.price * viajantes, lang)}</span>
            </div>

            <button
              type="button"
              onClick={reserve}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <IconBase name="ticket" size={18} /> {t('packages.reserve')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
