import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, todayISO } from '@/lib/format'
import type { BookingType } from '@/data/types'

/** Public search params — persisted so a search survives navigation. */
interface SearchState {
  /** active search tab */
  tab: BookingType
  /** destination slug or free text */
  destino: string
  /** ISO departure date */
  ida: string
  /** ISO return date */
  volta: string
  viajantes: number

  setTab: (tab: BookingType) => void
  setDestino: (destino: string) => void
  setDates: (ida: string, volta: string) => void
  setViajantes: (n: number) => void
  reset: () => void
}

const initialIda = addDays(todayISO(), 14)
const initialVolta = addDays(initialIda, 7)

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      tab: 'pacote',
      destino: '',
      ida: initialIda,
      volta: initialVolta,
      viajantes: 2,

      setTab(tab) {
        set({ tab })
      },
      setDestino(destino) {
        set({ destino })
      },
      setDates(ida, volta) {
        set({ ida, volta })
      },
      setViajantes(n) {
        set({ viajantes: Math.max(1, n) })
      },
      reset() {
        set({ tab: 'pacote', destino: '', ida: addDays(todayISO(), 14), volta: addDays(todayISO(), 21), viajantes: 2 })
      },
    }),
    { name: 'tv-search' }
  )
)
