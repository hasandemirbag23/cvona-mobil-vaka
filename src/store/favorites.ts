import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Job, JobSummary } from '@/api/types';

/** Yalnızca `id` değil ilanın kendisi de saklanır; favoriler bağlantı yokken de açılır. */
export type Favorite = {
  /** Listeden eklenince önce özettir, sunucudan detay gelince tamamlanır. */
  job: JobSummary | Job;
  addedAt: number;
  /** Sunucudan bir kez öğrenilince saklanır; bağlantı yokken de bilinir. */
  isClosed: boolean;
};

type FavoritesState = {
  favorites: Record<number, Favorite>;
  isReady: boolean;
  toggle: (job: JobSummary | Job) => void;
  /** Sunucudan gelen güncel bilgiyi kayıtlı favoriye işler. */
  updateFavorite: (id: number, changes: Partial<Pick<Favorite, 'job' | 'isClosed'>>) => void;
};

export const useFavorites = create<FavoritesState>()(
  persist(
    (set) => ({
      favorites: {},
      isReady: false,

      toggle: (job) =>
        set(({ favorites }) => {
          if (!favorites[job.id]) {
            const favorite = { job, addedAt: Date.now(), isClosed: false };
            return { favorites: { ...favorites, [job.id]: favorite } };
          }
          const { [job.id]: _removed, ...remaining } = favorites;
          return { favorites: remaining };
        }),

      updateFavorite: (id, changes) =>
        set((state) => {
          const favorite = state.favorites[id];
          if (!favorite) return state;
          return { favorites: { ...state.favorites, [id]: { ...favorite, ...changes } } };
        }),
    }),
    {
      name: 'favorites',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ favorites }) => ({ favorites }),
      // Kayıt okunamasa bile uygulama açılmalı; bu yüzden hata durumunda da hazır sayılır.
      onRehydrateStorage: () => () => useFavorites.setState({ isReady: true }),
    },
  ),
);

export function useIsFavorite(id: number): boolean {
  return useFavorites((state) => id in state.favorites);
}
