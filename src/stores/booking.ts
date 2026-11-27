import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BookingType } from '@/data/types'

/** A traveler on the booking draft. */
export interface DraftTraveler {
  name: string
  document: string
}

/** Public booking-in-progress draft — persisted so checkout survives reloads. */
interface BookingDraftState {
  type: BookingType | null
  /** slug of package / hotel, or flight id label */
  refSlug: string
  title: string
  destinationSlug: string
  startDate: string
  endDate: string
  travelers: number
  /** unit price (per person / per night) for the selected item (BRL) */
  unitPrice: number
  /** computed total (BRL) */
  total: number
  /** confirmation code once the booking is created */
  confirmedCode: string | null

  start: (input: {
    type: BookingType
    refSlug: string
    title: string
    destinationSlug: string
    startDate: string
    endDate: string
    travelers: number
    unitPrice: number
    total: number
  }) => void
  setTravelers: (n: number) => void
  confirm: (code: string) => void
  reset: () => void
}

const EMPTY = {
  type: null,
  refSlug: '',
  title: '',
  destinationSlug: '',
  startDate: '',
  endDate: '',
  travelers: 1,
  unitPrice: 0,
  total: 0,
  confirmedCode: null,
}

export const useBookingStore = create<BookingDraftState>()(
  persist(
    (set) => ({
      ...EMPTY,

      start(input) {
        set({ ...input, confirmedCode: null })
      },
      setTravelers(n) {
        set((s) => {
          const travelers = Math.max(1, n)
          return { travelers, total: s.unitPrice * travelers }
        })
      },
      confirm(code) {
        set({ confirmedCode: code })
      },
      reset() {
        set({ ...EMPTY })
      },
    }),
    { name: 'tv-booking' }
  )
)
