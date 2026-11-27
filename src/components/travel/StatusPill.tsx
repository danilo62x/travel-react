import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { BookingStatus, BookingType } from '@/data/types'

type BadgeColor = 'brand' | 'success' | 'warning' | 'error' | 'gray'

export const STATUS_COLOR: Record<BookingStatus, BadgeColor> = {
  confirmada: 'success',
  pendente: 'warning',
  cancelada: 'error',
  concluida: 'gray',
}

export const TYPE_COLOR: Record<BookingType, BadgeColor> = {
  pacote: 'brand',
  voo: 'success',
  hotel: 'warning',
}

export const TYPE_ICON: Record<BookingType, string> = {
  pacote: 'luggage',
  voo: 'plane',
  hotel: 'hotel',
}

export function BookingStatusPill({ status }: { status: BookingStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={STATUS_COLOR[status]} dot>
      {t(`bookingStatuses.${status}`)}
    </Badge>
  )
}

export function BookingTypePill({ type }: { type: BookingType }) {
  const { t } = useTranslation()
  return (
    <Badge color={TYPE_COLOR[type]} icon={TYPE_ICON[type]} variant="soft">
      {t(`bookingTypes.${type}`)}
    </Badge>
  )
}
