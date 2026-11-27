import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { useUiStore } from '@/stores/ui'
import { destinationBySlug } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import RatingStars from '@/components/travel/RatingStars'
import Badge from '@/components/ui/Badge'
import { TextField, SelectField } from '@/components/ui/FormikField'
import type { Package } from '@/data/types'

interface FormValues {
  title: string
  destinationSlug: string
  price: number
  oldPrice: number
  durationDays: number
  durationNights: number
  rating: number
}

const schema = Yup.object({
  title: Yup.string().required(),
  destinationSlug: Yup.string().required(),
  price: Yup.number().min(0).required(),
  oldPrice: Yup.number().min(0),
  durationDays: Yup.number().min(1).required(),
  durationNights: Yup.number().min(0).required(),
  rating: Yup.number().min(0).max(5).required(),
})

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function PackagesAdminPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('packagesAdmin.title'))

  const packages = useTravelStore((s) => s.packages)
  const destinations = useTravelStore((s) => s.destinations)
  const addPackage = useTravelStore((s) => s.addPackage)
  const updatePackage = useTravelStore((s) => s.updatePackage)
  const removePackage = useTravelStore((s) => s.removePackage)
  const notify = useUiStore((s) => s.notifySuccess)

  const [editing, setEditing] = useState<Package | null>(null)
  const [open, setOpen] = useState(false)

  const openNew = () => {
    setEditing(null)
    setOpen(true)
  }
  const openEdit = (pkg: Package) => {
    setEditing(pkg)
    setOpen(true)
  }

  const initialValues: FormValues = editing
    ? {
        title: editing.title,
        destinationSlug: editing.destinationSlug,
        price: editing.price,
        oldPrice: editing.oldPrice,
        durationDays: editing.durationDays,
        durationNights: editing.durationNights,
        rating: editing.rating,
      }
    : {
        title: '',
        destinationSlug: destinations[0]?.slug ?? '',
        price: 0,
        oldPrice: 0,
        durationDays: 5,
        durationNights: 4,
        rating: 4.5,
      }

  const columns = useMemo<ColumnDef<Package, any>[]>(
    () => [
      {
        header: t('packagesAdmin.name'),
        accessorKey: 'title',
        cell: ({ row }) => <span className="font-medium text-heading">{row.original.title}</span>,
      },
      {
        header: t('packagesAdmin.destination'),
        accessorFn: (p) => destinationBySlug(destinations, p.destinationSlug)?.city ?? p.destinationSlug,
        id: 'destination',
        cell: ({ row }) => (
          <span className="text-sm text-muted">{destinationBySlug(destinations, row.original.destinationSlug)?.city}</span>
        ),
      },
      {
        header: t('packagesAdmin.duration'),
        accessorKey: 'durationDays',
        cell: ({ row }) => (
          <span className="text-sm text-muted">{t('packages.durationShort', { days: row.original.durationDays, nights: row.original.durationNights })}</span>
        ),
      },
      {
        header: t('packagesAdmin.price'),
        accessorKey: 'price',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-medium text-heading">{formatCurrency(row.original.price, lang)}</span>
            {row.original.oldPrice > row.original.price && <Badge color="error">{t('packages.offer')}</Badge>}
          </div>
        ),
      },
      {
        header: t('packagesAdmin.rating'),
        accessorKey: 'rating',
        cell: ({ row }) => <RatingStars value={row.original.rating} showValue size={13} />,
      },
      {
        header: t('packagesAdmin.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => openEdit(row.original)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:border-brand-300 hover:text-brand-600"
              aria-label={t('common.edit')}
            >
              <IconBase name="edit" size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm(t('packagesAdmin.confirmDelete'))) {
                  removePackage(row.original.slug)
                  notify(t('packagesAdmin.deleted'))
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:border-error-300 hover:text-error-600"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={14} />
            </button>
          </div>
        ),
      },
    ],
    [t, lang, destinations, removePackage, notify]
  )

  return (
    <>
      <PageHeader
        title={t('packagesAdmin.title')}
        subtitle={t('packagesAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={openNew}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('packagesAdmin.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={packages} pageSize={10} />

      <ModalBase
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('packagesAdmin.edit') : t('packagesAdmin.new')}
        size="lg"
      >
        <Formik
          initialValues={initialValues}
          validationSchema={schema}
          enableReinitialize
          onSubmit={(values) => {
            if (editing) {
              updatePackage(editing.slug, { ...values })
              notify(t('packagesAdmin.updated'))
            } else {
              addPackage({
                ...values,
                slug: `${slugify(values.title)}-${Date.now().toString(36)}`,
                includes: ['flight', 'hotel', 'breakfast'],
                reviews: 0,
                photos: 5,
                featured: false,
                itinerary: [],
              })
              notify(t('packagesAdmin.created'))
            }
            setOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="title" label={t('packagesAdmin.name')} />
            <SelectField name="destinationSlug" label={t('packagesAdmin.destination')}>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug} className="bg-white dark:bg-gray-dark">
                  {d.city}, {d.country}
                </option>
              ))}
            </SelectField>
            <div className="grid grid-cols-2 gap-4">
              <TextField name="price" type="number" label={t('packagesAdmin.price')} />
              <TextField name="oldPrice" type="number" label={t('packagesAdmin.oldPrice')} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <TextField name="durationDays" type="number" label={t('packagesAdmin.days')} />
              <TextField name="durationNights" type="number" label={t('packagesAdmin.nights')} />
              <TextField name="rating" type="number" step="0.1" label={t('packagesAdmin.rating')} />
            </div>
            <div className="flex justify-end gap-2 border-t border-themed pt-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {editing ? t('common.save') : t('packagesAdmin.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
