import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { bookingsForClient, destinationBySlug } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { BookingStatusPill } from '@/components/travel/StatusPill'
import type { Client } from '@/data/types'

const TIER_COLOR: Record<Client['tier'], 'warning' | 'gray' | 'brand'> = {
  ouro: 'warning',
  prata: 'gray',
  bronze: 'brand',
}

export default function ClientsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('clients.title'))

  const clients = useTravelStore((s) => s.clients)
  const bookings = useTravelStore((s) => s.bookings)
  const destinations = useTravelStore((s) => s.destinations)
  const [selected, setSelected] = useState<Client | null>(null)

  const trips = useMemo(
    () => (selected ? bookingsForClient(bookings, selected.id) : []),
    [selected, bookings]
  )

  const columns = useMemo<ColumnDef<Client, any>[]>(
    () => [
      {
        header: t('clients.name'),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} size="sm" />
            <div>
              <p className="font-medium text-heading">{row.original.name}</p>
              <p className="text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        header: t('clients.contact'),
        accessorKey: 'phone',
        cell: ({ row }) => <span className="text-sm text-muted">{row.original.phone}</span>,
      },
      {
        header: t('clients.country'),
        accessorKey: 'country',
        cell: ({ row }) => <span className="text-sm text-body">{row.original.country}</span>,
      },
      {
        header: t('clients.tier'),
        accessorKey: 'tier',
        cell: ({ row }) => (
          <Badge color={TIER_COLOR[row.original.tier]} icon="star">{t(`tiers.${row.original.tier}`)}</Badge>
        ),
      },
      {
        header: t('clients.trips'),
        accessorKey: 'trips',
        cell: ({ row }) => <span className="font-medium text-heading">{row.original.trips}</span>,
      },
      {
        header: t('clients.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setSelected(row.original)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-2.5 text-xs font-medium text-body transition hover:border-brand-300"
          >
            <IconBase name="eye" size={14} /> {t('clients.view')}
          </button>
        ),
      },
    ],
    [t]
  )

  return (
    <>
      <PageHeader title={t('clients.title')} subtitle={t('clients.subtitle')} />

      <DataTable columns={columns} data={clients} pageSize={10} />

      <ModalBase open={selected !== null} onClose={() => setSelected(null)} title={t('clients.profile')} size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={selected.name} size="xl" />
              <div>
                <p className="text-lg font-semibold text-heading">{selected.name}</p>
                <p className="text-sm text-muted">{selected.email} · {selected.phone}</p>
                <div className="mt-1.5">
                  <Badge color={TIER_COLOR[selected.tier]} icon="star">{t(`tiers.${selected.tier}`)}</Badge>
                </div>
              </div>
            </div>

            {selected.notes && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{t('clients.notes')}</p>
                <p className="rounded-lg bg-gray-50 p-3 text-sm text-body dark:bg-gray-900">{selected.notes}</p>
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t('clients.tripsHistory')}</p>
              {trips.length === 0 ? (
                <p className="text-sm text-muted">{t('clients.noTrips')}</p>
              ) : (
                <ul className="divide-y divide-themed">
                  {trips.map((b) => {
                    const d = destinationBySlug(destinations, b.destinationSlug)
                    return (
                      <li key={b.id} className="flex items-center gap-3 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                          <IconBase name={b.type === 'voo' ? 'plane' : b.type === 'hotel' ? 'hotel' : 'luggage'} size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-heading">{b.title}</p>
                          <p className="truncate text-xs text-muted">{d?.city} · {formatDate(b.startDate, lang)}</p>
                        </div>
                        <span className="text-sm font-medium text-heading">{formatCurrency(b.total, lang)}</span>
                        <BookingStatusPill status={b.status} />
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
