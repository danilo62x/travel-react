import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSearchStore } from '@/stores/search'
import { useTravelStore } from '@/stores/travel'
import { useBookingStore } from '@/stores/booking'
import { filterResults, type ResultFilters } from '@/data/query'
import SearchWidget from '@/components/travel/SearchWidget'
import FilterBar from '@/components/travel/FilterBar'
import PackageCard from '@/components/travel/PackageCard'
import HotelResultCard from '@/components/travel/HotelResultCard'
import FlightResultRow from '@/components/travel/FlightResultRow'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { nights } from '@/lib/format'
import type { Flight, Hotel } from '@/data/types'

const DEFAULT_FILTERS: ResultFilters = { maxPrice: 0, minStars: 0, stops: 'any', maxDuration: 0 }

export default function SearchPage() {
  const { t } = useTranslation()
  usePageTitle(t('search.title'))
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const tab = useSearchStore((s) => s.tab)
  const destino = useSearchStore((s) => s.destino)
  const ida = useSearchStore((s) => s.ida)
  const volta = useSearchStore((s) => s.volta)
  const viajantes = useSearchStore((s) => s.viajantes)
  const setDestino = useSearchStore((s) => s.setDestino)

  const packages = useTravelStore((s) => s.packages)
  const hotels = useTravelStore((s) => s.hotels)
  const flights = useTravelStore((s) => s.flights)
  const destinations = useTravelStore((s) => s.destinations)
  const startDraft = useBookingStore((s) => s.start)

  const [filters, setFilters] = useState<ResultFilters>(DEFAULT_FILTERS)
  const [mobileFilters, setMobileFilters] = useState(false)

  // Sync a `?destino=` query param into the search store on entry.
  useEffect(() => {
    const q = params.get('destino')
    if (q && q !== destino) setDestino(q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const results = useMemo(
    () => filterResults(tab, { packages, hotels, flights, destinations }, destino, filters),
    [tab, packages, hotels, flights, destinations, destino, filters]
  )

  const count = results.packages.length + results.hotels.length + results.flights.length
  const destLabel = destinations.find((d) => d.slug === destino)?.city ?? t('search.allDestinations')

  const handleFilter = (patch: Partial<ResultFilters>) => setFilters((f) => ({ ...f, ...patch }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  const selectHotel = (h: Hotel) => {
    const n = Math.max(1, nights(ida, volta))
    startDraft({
      type: 'hotel', refSlug: h.slug, title: h.name, destinationSlug: h.destinationSlug,
      startDate: ida, endDate: volta, travelers: viajantes, unitPrice: h.nightly, total: h.nightly * n,
    })
    navigate('/checkout')
  }

  const selectFlight = (f: Flight) => {
    const dest = destinations.find((d) => d.city === f.destination)
    startDraft({
      type: 'voo', refSlug: `${f.originCode}-${f.destinationCode}`,
      title: `${f.originCode} → ${f.destinationCode} (${f.airline})`,
      destinationSlug: dest?.slug ?? destino, startDate: ida, endDate: volta,
      travelers: viajantes, unitPrice: f.price, total: f.price * viajantes,
    })
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading">{t('search.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('search.subtitle')}</p>

      <div className="mt-6">
        <SearchWidget variant="bar" />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-muted">
          <span className="font-medium text-heading">{t('search.resultsFor', { destination: destLabel })}</span>
          {' · '}
          {t('common.results', { count })}
        </p>
        <button
          type="button"
          onClick={() => setMobileFilters((s) => !s)}
          className="flex items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-body lg:hidden"
        >
          <IconBase name="sliders" size={16} /> {t('filters.title')}
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className={`${mobileFilters ? 'block' : 'hidden'} lg:block`}>
          <FilterBar type={tab} filters={filters} onChange={handleFilter} onReset={resetFilters} />
        </div>

        <div>
          {count === 0 ? (
            <EmptyState icon="compass" title={t('search.emptyTitle')} description={t('search.emptyDesc')} />
          ) : (
            <div className="space-y-6">
              {tab === 'pacote' && (
                <div className="grid gap-6 sm:grid-cols-2">
                  {results.packages.map((p) => (
                    <PackageCard key={p.slug} pkg={p} />
                  ))}
                </div>
              )}
              {tab === 'hotel' && (
                <div className="space-y-4">
                  {results.hotels.map((h) => (
                    <HotelResultCard key={h.slug} hotel={h} onSelect={selectHotel} />
                  ))}
                </div>
              )}
              {tab === 'voo' && (
                <div className="space-y-4">
                  {results.flights.map((f) => (
                    <FlightResultRow key={f.id} flight={f} onSelect={selectFlight} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
