import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { photoUrl } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { destinationBySlug } from '@/data/query'
import { useTravelStore } from '@/stores/travel'
import IconBase from '@/components/ui/IconBase'
import RatingStars from './RatingStars'
import type { Package } from '@/data/types'

interface Props {
  pkg: Package
}

export default function PackageCard({ pkg }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const destinations = useTravelStore((s) => s.destinations)
  const dest = destinationBySlug(destinations, pkg.destinationSlug)
  const hasOffer = pkg.oldPrice > pkg.price

  return (
    <Link
      to={`/pacotes/${pkg.slug}`}
      className="group surface-card flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={photoUrl(pkg.slug, 1, 640, 400)}
          alt={pkg.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {hasOffer && (
          <span className="absolute left-3 top-3 rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">
            {t('packages.offer')}
          </span>
        )}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gray-950/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          <IconBase name="calendar" size={12} />
          {t('packages.durationShort', { days: pkg.durationDays, nights: pkg.durationNights })}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-xs text-muted">
          <IconBase name="map-pin" size={13} /> {dest ? `${dest.city}, ${dest.country}` : pkg.destinationSlug}
        </p>
        <h3 className="mt-1 text-base font-semibold text-heading">{pkg.title}</h3>
        <div className="mt-2">
          <RatingStars value={pkg.rating} reviews={pkg.reviews} />
        </div>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            {hasOffer && (
              <span className="block text-xs text-muted line-through">{formatCurrency(pkg.oldPrice, lang)}</span>
            )}
            <span className="text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(pkg.price, lang)}</span>
            <span className="ml-1 text-xs text-muted">{t('packages.perPerson')}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 group-hover:gap-2 transition-[gap]">
            {t('packages.view')} <IconBase name="arrow-right" size={15} />
          </span>
        </div>
      </div>
    </Link>
  )
}
