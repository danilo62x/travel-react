import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSearchStore } from '@/stores/search'
import { useTravelStore } from '@/stores/travel'
import { addDays, todayISO } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { BookingType } from '@/data/types'

interface Props {
  /** 'hero' = larger card on home; 'bar' = compact bar on results */
  variant?: 'hero' | 'bar'
}

const TABS: { type: BookingType; icon: string; key: string }[] = [
  { type: 'pacote', icon: 'luggage', key: 'search.tabs.packages' },
  { type: 'voo', icon: 'plane', key: 'search.tabs.flights' },
  { type: 'hotel', icon: 'hotel', key: 'search.tabs.hotels' },
]

export default function SearchWidget({ variant = 'hero' }: Props) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const destinations = useTravelStore((s) => s.destinations)

  const tab = useSearchStore((s) => s.tab)
  const destino = useSearchStore((s) => s.destino)
  const ida = useSearchStore((s) => s.ida)
  const volta = useSearchStore((s) => s.volta)
  const viajantes = useSearchStore((s) => s.viajantes)
  const setTab = useSearchStore((s) => s.setTab)
  const setDestino = useSearchStore((s) => s.setDestino)
  const setDates = useSearchStore((s) => s.setDates)
  const setViajantes = useSearchStore((s) => s.setViajantes)

  const today = todayISO()

  const handleIda = (v: string) => {
    const vo = v >= volta ? addDays(v, 7) : volta
    setDates(v, vo)
  }
  const handleVolta = (v: string) => {
    if (v > ida) setDates(ida, v)
  }

  const submit = () => navigate('/buscar')

  const fieldCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

  return (
    <div className={`surface-card rounded-2xl border shadow-theme-lg ${variant === 'hero' ? 'p-4 sm:p-5' : 'p-4'}`}>
      <div className="mb-4 flex gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((tb) => {
          const active = tab === tb.type
          return (
            <button
              key={tb.type}
              type="button"
              onClick={() => setTab(tb.type)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                active ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <IconBase name={tb.icon} size={16} />
              {t(tb.key)}
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr_auto_auto] lg:items-end">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
            <IconBase name="map-pin" size={14} /> {t('search.destination')}
          </span>
          <select value={destino} onChange={(e) => setDestino(e.target.value)} className={fieldCls}>
            <option value="" className="bg-white dark:bg-gray-dark">{t('search.anyDestination')}</option>
            {destinations.map((d) => (
              <option key={d.slug} value={d.slug} className="bg-white dark:bg-gray-dark">
                {d.city}, {d.country}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
            <IconBase name="calendar" size={14} /> {t('search.depart')}
          </span>
          <input type="date" min={today} value={ida} onChange={(e) => handleIda(e.target.value)} className={fieldCls} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
            <IconBase name="calendar" size={14} /> {t('search.return')}
          </span>
          <input type="date" min={ida} value={volta} onChange={(e) => handleVolta(e.target.value)} className={fieldCls} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
            <IconBase name="users" size={14} /> {t('search.travelers')}
          </span>
          <select value={viajantes} onChange={(e) => setViajantes(Number(e.target.value))} className={fieldCls}>
            {[1, 2, 3, 4, 5, 6].map((g) => (
              <option key={g} value={g} className="bg-white dark:bg-gray-dark">
                {t('search.travelerCount', { count: g })}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={submit}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="search" size={16} />
          {t('search.cta')}
        </button>
      </div>
    </div>
  )
}
