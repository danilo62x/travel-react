import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { clientById, computeMetrics, recentBookings, typeOrder } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/travel/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import { BookingStatusPill, BookingTypePill } from '@/components/travel/StatusPill'
import type { BookingType } from '@/data/types'

export default function FinancialPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('financial.title'))

  const bookings = useTravelStore((s) => s.bookings)
  const clients = useTravelStore((s) => s.clients)

  const m = computeMetrics(bookings)
  const received = m.revenue - m.pending
  const commission = Math.round(m.revenue * 0.1)

  const types = typeOrder()
  const revenueByType: Record<BookingType, number> = { pacote: 0, voo: 0, hotel: 0 }
  for (const b of bookings) {
    if (b.status === 'cancelada') continue
    revenueByType[b.type] += b.total
  }

  const payments = recentBookings(bookings, 8)

  const barOptions: ApexOptions = {
    chart: { type: 'bar' },
    xaxis: { categories: types.map((c) => t(`bookingTypes.${c}`)) },
    yaxis: { labels: { formatter: (v) => formatCurrency(v, lang) } },
    colors: ['#465fff'],
    plotOptions: { bar: { borderRadius: 6, columnWidth: '45%' } },
    dataLabels: { enabled: false },
  }

  return (
    <>
      <PageHeader title={t('financial.title')} subtitle={t('financial.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('financial.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="brand" />
        <KpiCard title={t('financial.received')} value={formatCurrency(received, lang)} icon="check-circle" accent="success" />
        <KpiCard title={t('financial.pending')} value={formatCurrency(m.pending, lang)} icon="clock" accent="warning" />
        <KpiCard title={t('financial.commission')} value={formatCurrency(commission, lang)} icon="trending-up" accent="info" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-1">
          <h3 className="text-base font-semibold text-heading">{t('financial.byTypeTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('financial.amount'), data: types.map((c) => revenueByType[c]) }]} options={barOptions} />
          </div>
        </div>

        <div className="surface-card overflow-hidden rounded-2xl border xl:col-span-2">
          <div className="border-b border-themed p-5">
            <h3 className="text-base font-semibold text-heading">{t('financial.paymentsTitle')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="px-5 py-3 font-medium">{t('financial.client')}</th>
                  <th className="px-5 py-3 font-medium">{t('financial.booking')}</th>
                  <th className="px-5 py-3 font-medium">{t('financial.date')}</th>
                  <th className="px-5 py-3 font-medium">{t('financial.amount')}</th>
                  <th className="px-5 py-3 font-medium">{t('financial.status')}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((b) => {
                  const c = clientById(clients, b.clientId)
                  return (
                    <tr key={b.id} className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                      <td className="px-5 py-3 font-medium text-heading">{c?.name}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <BookingTypePill type={b.type} />
                          <span className="text-xs text-muted">{b.code}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted">{formatDate(b.createdAt.slice(0, 10), lang)}</td>
                      <td className="px-5 py-3 font-medium text-heading">{formatCurrency(b.total, lang)}</td>
                      <td className="px-5 py-3"><BookingStatusPill status={b.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
