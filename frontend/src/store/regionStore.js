
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useRegionStore = create(
  persist(
    (set) => ({
      selectedRegion: null, // { type: 'village', id: 1, name: 'Ward 3', hierarchy: { state, district, block, panchayat } }
      
      setRegion: (region) => set({ selectedRegion: region }),
      
      clearRegion: () => set({ selectedRegion: null }),
    }),
    {
      name: 'gram-vikas-region-storage',
    }
  )
);

export default useRegionStore;
