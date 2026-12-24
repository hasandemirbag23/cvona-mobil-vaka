import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type MyCitiesState = {
  /** Kullanıcının seçtiği şehirler, seçtiği sırayla. Hiç düzenlenmediyse `null`. */
  cities: string[] | null;
  isReady: boolean;
  setCities: (cities: string[]) => void;
};

export const useMyCitiesStore = create<MyCitiesState>()(
  persist(
    (set) => ({
      cities: null,
      isReady: false,
      setCities: (cities) => set({ cities }),
    }),
    {
      name: 'my-cities',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ cities }) => ({ cities }),
      // Kayıt okunamasa bile uygulama açılmalı; bu yüzden hata durumunda da hazır sayılır.
      onRehydrateStorage: () => () => useMyCitiesStore.setState({ isReady: true }),
    },
  ),
);
