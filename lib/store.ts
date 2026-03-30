// lib/store.ts — global state with localStorage persistence
'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Deal, defaultDeal, sampleDeals } from './calc'

interface Store {
  deals: Deal[]
  activeDealId: string
  activePage: 'analyzer' | 'rentroll' | 'projections' | 'scenarios'
  setActiveDeal: (id: string) => void
  setActivePage: (page: Store['activePage']) => void
  updateDeal: (id: string, patch: Partial<Deal>) => void
  addDeal: () => void
  deleteDeal: (id: string) => void
  duplicateDeal: (id: string) => void
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      deals: sampleDeals,
      activeDealId: sampleDeals[0].id,
      activePage: 'analyzer',

      setActiveDeal: (id) => set({ activeDealId: id }),
      setActivePage: (page) => set({ activePage: page }),

      updateDeal: (id, patch) =>
        set((s) => ({
          deals: s.deals.map((d) =>
            d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d
          ),
        })),

      addDeal: () => {
        const nd = defaultDeal()
        set((s) => ({ deals: [...s.deals, nd], activeDealId: nd.id }))
      },

      deleteDeal: (id) =>
        set((s) => {
          const remaining = s.deals.filter((d) => d.id !== id)
          return {
            deals: remaining.length > 0 ? remaining : [defaultDeal()],
            activeDealId: remaining.length > 0 ? remaining[0].id : get().activeDealId,
          }
        }),

      duplicateDeal: (id) => {
        const deal = get().deals.find((d) => d.id === id)
        if (!deal) return
        const nd = { ...deal, id: crypto.randomUUID(), name: `${deal.name} (Copy)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        set((s) => ({ deals: [...s.deals, nd], activeDealId: nd.id }))
      },
    }),
    { name: 'underwrite-deals' }
  )
)

export const useActiveDeal = () => {
  const { deals, activeDealId } = useStore()
  return deals.find((d) => d.id === activeDealId) ?? deals[0]
}
