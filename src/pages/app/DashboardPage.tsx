import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useTravelStore } from '@/stores/travel'
import { REVENUE_SERIES } from '@/data/mock'
import {
  computeMetrics,
  byType,
  typeOrder,
  popularDestinations,
  revenueSeries,
  recentBookings,
  destinationBySlug,
  clientById,
} from '@/data/query'
import { formatCompact, formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/travel/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import { BookingStatusPill, BookingTypePill } from '@/components/travel/StatusPill'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const bookings = useTravelStore((s) => s.bookings)
  const clients = useTravelStore((s) => s.clients)
  const destinations = useTravelStore((s) => s.destinations)

  const m = computeMetrics(bookings)
  const types = typeOrder()
  const typeCounts = byType(bookings)
  const popular = popularDestinations(bookings, 5)
  const series = revenueSeries(REVENUE_SERIES)
  const recent = recentBookings(bookings, 6)

  const revenueArea: ApexOptions = {
    chart: { type: 'area', stacked: false },
    xaxis: { categories: series.map((s) => s.label) },
    yaxis: [
      { title: { text: t('dashboard.bookingsLabel') }, labels: { formatter: (v) => `${Math.round(v)}` } },
      { opposite: true, title: { text: t('dashboard.revenueLabel') }, labels: { formatter: (v) => formatCompact(v, lang) } },
    ],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff', '#12b76a'],
    legend: { position: 'top' },
  }

  const typeDonut: ApexOptions = {
    labels: types.map((c) => t(`bookingTypes.${c}`)),
    legend: { position: 'bottom' },
    colors: ['#465fff', '#12b76a', '#f79009'],
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }

  const maxPopular = Math.max(1, ...popular.map((p) => p.bookings))

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.bookings')} value={m.bookings} icon="ticket" accent="brand" hint={t('dashboard.kpis.bookingsHint')} trend="up" trendValue="8%" />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="success" hint={t('dashboard.kpis.revenueHint')} trend="up" trendValue="12%" />
        <KpiCard title={t('dashboard.kpis.avgTicket')} value={formatCurrency(m.avgTicket, lang)} icon="trending-up" accent="info" />
        <KpiCard title={t('dashboard.kpis.destinations')} value={m.destinations} icon="globe" accent="warning" hint={t('dashboard.kpis.pending') + ': ' + formatCurrency(m.pending, lang)} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.revenueTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={320}
              series={[
                { name: t('dashboard.bookingsLabel'), data: series.map((s) => s.bookings) },
                { name: t('dashboard.revenueLabel'), data: series.map((s) => s.revenue) },
              ]}
              options={revenueArea}
            />
          </div>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.typeTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={320} series={types.map((c) => typeCounts[c])} options={typeDonut} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Popular destinations */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.popularTitle')}</h3>
            <Link to="/destinos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <ul className="mt-4 space-y-4">
            {popular.map((p) => {
              const d = destinationBySlug(destinations, p.slug)
              return (
                <li key={p.slug}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 font-medium text-body">
                      <IconBase name="map-pin" size={14} className="text-brand-500" /> {d?.city ?? p.slug}
                    </span>
                    <span className="text-muted">{p.bookings}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${(p.bookings / maxPopular) * 100}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Recent bookings */}
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentTitle')}</h3>
            <Link to="/app/reservas" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('dashboard.viewBookings')}</Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noBookings')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {recent.map((b) => {
                const c = clientById(clients, b.clientId)
                const d = destinationBySlug(destinations, b.destinationSlug)
                return (
                  <li key={b.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <IconBase name={b.type === 'voo' ? 'plane' : b.type === 'hotel' ? 'hotel' : 'luggage'} size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{c?.name}</p>
                      <p className="truncate text-xs text-muted">{d?.city ?? b.destinationSlug} · {b.code}</p>
                    </div>
                    <span className="hidden sm:block"><BookingTypePill type={b.type} /></span>
                    <BookingStatusPill status={b.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
