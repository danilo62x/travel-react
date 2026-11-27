import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { BOOKINGS, CLIENTS, DESTINATIONS, FLIGHTS, HOTELS, PACKAGES, photoUrl } from '@/data/mock'
import type {
  Booking,
  BookingStatus,
  Client,
  Destination,
  Flight,
  Hotel,
  Package,
} from '@/data/types'
import type { BookingFilters } from '@/data/query'

interface TravelState {
  destinations: Destination[]
  packages: Package[]
  flights: Flight[]
  hotels: Hotel[]
  bookings: Booking[]
  clients: Client[]
  /** persisted booking-list filters (admin) */
  filters: BookingFilters

  // admin package actions
  addPackage: (input: Omit<Package, 'id'>) => Package
  updatePackage: (slug: string, patch: Partial<Package>) => void
  removePackage: (slug: string) => void

  // booking actions
  setBookingStatus: (id: number, status: BookingStatus) => void
  addBooking: (input: Omit<Booking, 'id' | 'code' | 'createdAt'>) => Booking

  // filters
  setFilters: (patch: Partial<BookingFilters>) => void
  resetFilters: () => void

  reset: () => void
}

let seq = 6000
const nextId = () => ++seq

const DEFAULT_FILTERS: BookingFilters = { query: '', type: '', status: '', from: '', to: '' }

export const useTravelStore = create<TravelState>()(
  persist(
    (set, get) => ({
      destinations: DESTINATIONS,
      packages: PACKAGES,
      flights: FLIGHTS,
      hotels: HOTELS,
      bookings: BOOKINGS,
      clients: CLIENTS,
      filters: DEFAULT_FILTERS,

      addPackage(input) {
        const id = nextId()
        const pkg: Package = { ...input, id }
        set({ packages: [pkg, ...get().packages] })
        return pkg
      },
      updatePackage(slug, patch) {
        set({ packages: get().packages.map((p) => (p.slug === slug ? { ...p, ...patch } : p)) })
      },
      removePackage(slug) {
        set({ packages: get().packages.filter((p) => p.slug !== slug) })
      },

      setBookingStatus(id, status) {
        set({ bookings: get().bookings.map((b) => (b.id === id ? { ...b, status } : b)) })
      },
      addBooking(input) {
        const id = nextId()
        const booking: Booking = {
          ...input,
          id,
          code: `TV-${id}`,
          createdAt: new Date().toISOString(),
        }
        set({ bookings: [booking, ...get().bookings] })
        return booking
      },

      setFilters(patch) {
        set({ filters: { ...get().filters, ...patch } })
      },
      resetFilters() {
        set({ filters: DEFAULT_FILTERS })
      },

      reset() {
        set({
          destinations: DESTINATIONS,
          packages: PACKAGES,
          flights: FLIGHTS,
          hotels: HOTELS,
          bookings: BOOKINGS,
          clients: CLIENTS,
          filters: DEFAULT_FILTERS,
        })
      },
    }),
    {
      name: 'tv-travel',
      // persist mutable data + filters
      partialize: (s) => ({
        packages: s.packages,
        bookings: s.bookings,
        clients: s.clients,
        filters: s.filters,
      }),
    }
  )
)

export { photoUrl }
