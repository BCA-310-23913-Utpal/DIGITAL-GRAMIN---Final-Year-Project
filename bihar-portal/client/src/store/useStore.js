import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set) => ({
      // Selection State
      selectedRegion: null,
      setSelectedRegion: (region) => set({ selectedRegion: region }),
      clearRegion: () => set({ selectedRegion: null }),

      // Auth State
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: 'bihar-gov-storage',
    }
  )
);
