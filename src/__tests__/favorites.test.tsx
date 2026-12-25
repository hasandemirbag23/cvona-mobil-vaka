import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { ApiError, ConnectionError } from '@/api/errors';
import { fetchJob } from '@/api/jobs';
import type { JobSummary } from '@/api/types';
import FavoritesScreen from '@/app/(tabs)/favorites';
import { JobCard } from '@/components/JobCard';
import { useFavorites } from '@/store/favorites';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('@/api/jobs');

/** Önbellek zamanlayıcısı kurulmaz; yoksa Jest testler bitince beş dakika kapanmaz. */
const QUERY_OPTIONS = { defaultOptions: { queries: { retry: false, gcTime: Infinity } } };
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const job: JobSummary = {
  id: 7,
  title: 'Mobil Geliştirici',
  company: 'Örnek Yazılım',
  city: 'İzmir',
  workType: 'Staj',
  postedAt: '2026-12-20',
  salaryRange: null,
};

const renderFavorites = () =>
  render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <FavoritesScreen />
    </QueryClientProvider>,
  );

beforeEach(async () => {
  jest.mocked(fetchJob).mockReset();
  await AsyncStorage.clear();
  useFavorites.setState({ favorites: {} });
});

test('ilan karttaki kalple favorilere eklenir ve çıkarılır', async () => {
  const user = userEvent.setup();
  jest.mocked(fetchJob).mockRejectedValue(new ConnectionError());
  await render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <JobCard job={job} />
    </QueryClientProvider>,
  );

  await user.press(screen.getByRole('button', { name: 'Favorilere ekle' }));
  expect(useFavorites.getState().favorites[job.id].job).toEqual(job);

  await user.press(screen.getByRole('button', { name: 'Favorilerden çıkar' }));
  expect(useFavorites.getState().favorites).toEqual({});
});

test('favoriler uygulama yeniden açılınca API olmadan görünür', async () => {
  useFavorites.getState().toggle(job);
  const savedFavorites = await AsyncStorage.getItem('favorites');

  // Uygulamanın kapanıp açılması: bellek boşalır, telefondaki kayıt kalır.
  useFavorites.setState({ favorites: {} });
  await AsyncStorage.setItem('favorites', savedFavorites!);
  await act(() => useFavorites.persist.rehydrate());

  jest.mocked(fetchJob).mockRejectedValue(new ConnectionError());
  await renderFavorites();
  expect(await screen.findByText(/^Bağlantı yok/)).toBeOnTheScreen();
  expect(screen.getByText('Mobil Geliştirici')).toBeOnTheScreen();
  expect(screen.queryByText('Yayından kaldırıldı')).not.toBeOnTheScreen();
});

test('yayından kaldırılan favori silinmez, etiketlenir', async () => {
  useFavorites.getState().toggle(job);
  jest.mocked(fetchJob).mockRejectedValue(new ApiError(410, 'Bu ilan yayından kaldırıldı.'));

  await renderFavorites();

  expect(await screen.findByText('Yayından kaldırıldı')).toBeOnTheScreen();
  expect(screen.getByText('Mobil Geliştirici')).toBeOnTheScreen();
});

test('sunucu hatası favoriyi kaldırılmış göstermez', async () => {
  useFavorites.getState().toggle(job);
  jest.mocked(fetchJob).mockRejectedValue(new ApiError(500, 'Beklenmeyen bir hata oluştu.'));

  await renderFavorites();
  await waitFor(() => expect(fetchJob).toHaveBeenCalled());

  expect(screen.queryByText('Yayından kaldırıldı')).not.toBeOnTheScreen();
});
