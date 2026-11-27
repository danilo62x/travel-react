import { useTranslation } from 'react-i18next'
import { photoUrl } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { destinationBySlug } from '@/data/query'
import { useTravelStore } from '@/stores/travel'
import IconBase from '@/components/ui/IconBase'
import RatingStars from './RatingStars'
import type { Hotel } from '@/data/types'

const AMENITY_ICON: Record<string, string> = {
  wifi: 'wifi', breakfast: 'coffee', pool: 'wave', spa: 'sparkles', gym: 'dumbbell',
  beach: 'umbrella', restaurant: 'utensils', bar: 'coffee', parking: 'car', ac: 'snowflake',
  allInclusive: 'star', petFriendly: 'heart', seaView: 'wave', kidsClub: 'users',
}

interface Props {
  hotel: Hotel
  onSelect: (hotel: Hotel) => void
}

export default function HotelResultCard({ hotel: h, onSelect }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const destinations = useTravelStore((s) => s.destinations)
  const dest = destinationBySlug(destinations, h.destinationSlug)

  return (
    <div className="surface-card flex flex-col overflow-hidden rounded-2xl border sm:flex-row">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-gray-800 sm:aspect-auto sm:w-64 sm:shrink-0">
        <img src={photoUrl(h.slug, 1, 500, 350)} alt={h.name} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex">
              {Array.from({ length: h.stars }, (_, i) => (
                <IconBase key={i} name="star" size={13} className="text-warning-400" />
              ))}
            </span>
            <h3 className="mt-1 text-base font-semibold text-heading">{h.name}</h3>
            <p className="flex items-center gap-1 text-xs text-muted">
              <IconBase name="map-pin" size={13} /> {dest ? `${dest.city}, ${dest.country}` : h.destinationSlug}
            </p>
          </div>
          <RatingStars value={h.rating} reviews={h.reviews} showValue={false} size={13} />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {h.amenities.slice(0, 5).map((a) => (
            <span key={a} className="inline-flex items-center gap-1 rounded-lg bg-gray-50 px-2 py-1 text-xs text-muted dark:bg-gray-800">
              <IconBase name={AMENITY_ICON[a] ?? 'check'} size={12} /> {t(`hotelAmenities.${a}`)}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <span className="text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(h.nightly, lang)}</span>
            <span className="ml-1 text-xs text-muted">{t('hotels.perNight')}</span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(h)}
            className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('hotels.select')}
          </button>
        </div>
      </div>
    </div>
  )
}
