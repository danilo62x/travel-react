import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { photoUrl } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { Destination } from '@/data/types'

interface Props {
  destination: Destination
}

export default function DestinationCard({ destination: d }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <Link
      to={`/buscar?destino=${d.slug}`}
      className="group surface-card relative block overflow-hidden rounded-2xl border transition hover:shadow-theme-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={photoUrl(d.slug, 1, 600, 450)}
          alt={d.city}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <p className="flex items-center gap-1 text-xs opacity-90">
            <IconBase name="map-pin" size={13} /> {d.country}
          </p>
          <h3 className="text-lg font-bold">{d.city}</h3>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-xs text-muted">{t('destinations.from')}</span>
        <span className="text-sm font-bold text-brand-600 dark:text-brand-400">{formatCurrency(d.fromPrice, i18n.language)}</span>
      </div>
    </Link>
  )
}
