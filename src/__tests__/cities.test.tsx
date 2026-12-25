import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react-native';

import { ConnectionError } from '@/api/errors';
import { fetchCities, fetchJobs } from '@/api/jobs';
import JobsScreen from '@/app/(tabs)/index';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('@/api/jobs');

/** Önbellek zamanlayıcısı kurulmaz; yoksa Jest testler bitince beş dakika kapanmaz. */
const QUERY_OPTIONS = { defaultOptions: { queries: { retry: false, gcTime: Infinity } } };

const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('bağlantısız açılan uygulamada şehirler bağlantı gelince kendiliğinden yüklenir', async () => {
  jest.mocked(fetchJobs).mockRejectedValue(new ConnectionError());
  jest.mocked(fetchCities).mockRejectedValue(new ConnectionError());
  await render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <JobsScreen />
    </QueryClientProvider>,
  );
  await wait(1000);
  expect(screen.queryByRole('button', { name: 'İzmir' })).not.toBeOnTheScreen();

  jest.mocked(fetchCities).mockResolvedValue(['Ankara', 'İzmir']);
  await wait(6000);
  await wait(100);
  expect(screen.getByRole('button', { name: 'İzmir' })).toBeOnTheScreen();

  // Şehirler geldikten sonra API'ye yeniden sorulmaz.
  const callCount = jest.mocked(fetchCities).mock.calls.length;
  await wait(20_000);
  expect(fetchCities).toHaveBeenCalledTimes(callCount);
});
