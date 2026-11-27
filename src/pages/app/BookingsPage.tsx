import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { clientById, destinationBySlug, filterBookings } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import IconBase from '@/components/ui/IconBase'
import BookingDrawer from '@/components/travel/BookingDrawer'
import { BookingStatusPill, BookingTypePill } from '@/components/travel/StatusPill'
import type { Booking, BookingStatus, BookingType } from '@/data/types'

export default function BookingsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('bookings.title'))

  const bookings = useTravelStore((s) => s.bookings)
  const clients = useTravelStore((s) => s.clients)
  const destinations = useTravelStore((s) => s.destinations)
  const filters = useTravelStore((s) => s.filters)
  const setFilters = useTravelStore((s) => s.setFilters)

  const [selected, setSelected] = useState<Booking | null>(null)

  const filtered = useMemo(
    () => filterBookings(bookings, clients, filters),
    [bookings, clients, filters]
  )

  const columns = useMemo<ColumnDef<Booking, any>[]>(
    () => [
      {
        header: t('bookings.code'),
        accessorKey: 'code',
        cell: ({ row }) => <span className="font-medium text-heading">{row.original.code}</span>,
      },
      {
        header: t('bookings.type'),
        accessorKey: 'type',
        cell: ({ row }) => <BookingTypePill type={row.original.type} />,
      },
      {
        header: t('bookings.client'),
        accessorFn: (b) => clientById(clients, b.clientId)?.name ?? '',
        id: 'client',
        cell: ({ row }) => {
          const c = clientById(clients, row.original.clientId)
          return (
            <div>
              <p className="font-medium text-heading">{c?.name}</p>
              <p className="text-xs text-muted">{destinationBySlug(destinations, row.original.destinationSlug)?.city}</p>
            </div>
          )
        },
      },
      {
        header: t('bookings.dates'),
        accessorKey: 'startDate',
        cell: ({ row }) => (
          <span className="text-sm text-muted">
            {formatDate(row.original.startDate, lang)} — {formatDate(row.original.endDate, lang)}
          </span>
        ),
      },
      {
        header: t('bookings.total'),
        accessorKey: 'total',
        cell: ({ row }) => <span className="font-medium text-heading">{formatCurrency(row.original.total, lang)}</span>,
      },
      {
        header: t('bookings.status'),
        accessorKey: 'status',
        cell: ({ row }) => <BookingStatusPill status={row.original.status} />,
      },
      {
        header: t('bookings.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setSelected(row.original)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-2.5 text-xs font-medium text-body transition hover:border-brand-300"
          >
            <IconBase name="eye" size={14} /> {t('bookings.view')}
          </button>
        ),
      },
    ],
    [t, lang, clients, destinations]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  return (
    <>
      <PageHeader
        title={t('bookings.title')}
        subtitle={t('bookings.subtitle')}
        action={
          <div className="flex gap-2">
            <select
              value={filters.type ?? ''}
              onChange={(e) => setFilters({ type: e.target.value as BookingType | '' })}
              className={selectCls}
            >
              <option value="" className="bg-white dark:bg-gray-dark">{t('bookings.allTypes')}</option>
              {(['pacote', 'voo', 'hotel'] as BookingType[]).map((tp) => (
                <option key={tp} value={tp} className="bg-white dark:bg-gray-dark">{t(`bookingTypes.${tp}`)}</option>
              ))}
            </select>
            <select
              value={filters.status ?? ''}
              onChange={(e) => setFilters({ status: e.target.value as BookingStatus | '' })}
              className={selectCls}
            >
              <option value="" className="bg-white dark:bg-gray-dark">{t('bookings.allStatuses')}</option>
              {(['confirmada', 'pendente', 'concluida', 'cancelada'] as BookingStatus[]).map((st) => (
                <option key={st} value={st} className="bg-white dark:bg-gray-dark">{t(`bookingStatuses.${st}`)}</option>
              ))}
            </select>
          </div>
        }
      />

      <DataTable columns={columns} data={filtered} pageSize={10} />

      <BookingDrawer booking={selected} onClose={() => setSelected(null)} />
    </>
  )
}
