import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import DestinationCard from '@/components/travel/DestinationCard'
import type { Destination } from '@/data/types'

const REGIONS: (Destination['region'] | 'all')[] = ['all', 'nacional', 'americas', 'europa', 'asia']

export default function DestinationsPage() {
  const { t } = useTranslation()
  usePageTitle(t('destinations.title'))
  const destinations = useTravelStore((s) => s.destinations)
  const [region, setRegion] = useState<Destination['region'] | 'all'>('all')

  const filtered = useMemo(
    () => (region === 'all' ? destinations : destinations.filter((d) => d.region === region)),
    [destinations, region]
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('destinations.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('destinations.subtitle')}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegion(r)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              region === r
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t(`destinations.regions.${r}`)}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((d) => (
          <DestinationCard key={d.slug} destination={d} />
        ))}
      </div>
    </div>
  )
}
