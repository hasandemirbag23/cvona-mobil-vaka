import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { fetchCities } from '@/api/jobs';
import CitiesScreen from '@/app/cities';
import { useMyCitiesStore } from '@/store/myCities';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('@/api/jobs');

/** Önbellek zamanlayıcısı kurulmaz; yoksa Jest testler bitince beş dakika kapanmaz. */
const QUERY_OPTIONS = { defaultOptions: { queries: { gcTime: Infinity } } };

const ROW_HEIGHT = 56;

async function drag(label: string, distance: number) {
  const handle = screen.getByLabelText(label);
  await fireEvent(handle, 'responderGrant', { nativeEvent: { pageY: 300 } });
  await fireEvent(handle, 'responderMove', { nativeEvent: { pageY: 300 + distance } });
  await fireEvent(handle, 'responderRelease');
}

test('kullanıcının seçtiği şehirler ve sıraları telefonda saklanır', async () => {
  jest.mocked(fetchCities).mockResolvedValue(['Ankara', 'Bursa', 'İzmir']);
  const user = userEvent.setup();
  await render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <CitiesScreen />
    </QueryClientProvider>,
  );

  await user.press(await screen.findByRole('button', { name: 'Ankara, çıkar' }));
  await drag('Bursa, 1. sırada', ROW_HEIGHT);
  await user.press(screen.getByRole('button', { name: 'Ankara, ekle' }));

  // Uygulamanın yeniden açılması: bellek boş başlar, liste telefondaki kayıttan okunur.
  const saved = await AsyncStorage.getItem('my-cities');
  useMyCitiesStore.setState({ cities: null });
  await AsyncStorage.setItem('my-cities', saved ?? '');
  await useMyCitiesStore.persist.rehydrate();

  expect(useMyCitiesStore.getState().cities).toEqual(['İzmir', 'Bursa', 'Ankara']);
});
