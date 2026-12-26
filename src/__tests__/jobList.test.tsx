import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { ApiError, ConnectionError } from '@/api/errors';
import { fetchCities, fetchJobs } from '@/api/jobs';
import type { JobsPage } from '@/api/types';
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

function createPage(page: number, hasNext: boolean): JobsPage {
  const job = {
    id: page,
    title: `İlan ${page}`,
    company: 'Örnek Yazılım',
    city: 'Ankara',
    workType: 'Staj',
    postedAt: '2026-12-20',
    salaryRange: null,
  };
  return { items: [job], page, pageSize: 1, totalCount: 2, hasNext };
}

const renderScreen = () =>
  render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <JobsScreen />
    </QueryClientProvider>,
  );

/** Testte ekran ölçülmez; liste sona gelindiğini anlasın diye içeriğin boyu da bildirilir. */
async function scrollToEnd() {
  const job = screen.getByText('İlan 1');
  await fireEvent(job, 'contentSizeChange', 400, 1000);
  await fireEvent.scroll(job, {
    nativeEvent: {
      contentOffset: { x: 0, y: 400 },
      contentSize: { width: 400, height: 1000 },
      layoutMeasurement: { width: 400, height: 600 },
    },
  });
}

beforeEach(() => {
  jest.mocked(fetchJobs).mockReset();
  jest.mocked(fetchCities).mockResolvedValue(['Ankara']);
});

test('liste sonuna gelince sıradaki sayfa öncekinin altına eklenir', async () => {
  jest.mocked(fetchJobs).mockImplementation(async (_, page) => createPage(page, page === 1));
  await renderScreen();
  await screen.findByText('İlan 1');
  await scrollToEnd();

  expect(await screen.findByText('İlan 2')).toBeOnTheScreen();
  expect(screen.getByText('İlan 1')).toBeOnTheScreen();
});

test('sıradaki sayfa bağlantı yokken yüklenemezse neden yazar ve yeniden denenebilir', async () => {
  jest
    .mocked(fetchJobs)
    .mockResolvedValueOnce(createPage(1, true))
    .mockRejectedValueOnce(new ConnectionError())
    .mockResolvedValueOnce(createPage(2, false));
  const user = userEvent.setup();
  await renderScreen();
  await screen.findByText('İlan 1');
  await scrollToEnd();

  expect(await screen.findByText('Bağlantı yok, devamı yüklenemedi.')).toBeOnTheScreen();
  expect(screen.getByText('İlan 1')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByText('İlan 2')).toBeOnTheScreen();
});

test('liste yüklenemezse "Tekrar dene" ilanları getirir', async () => {
  jest
    .mocked(fetchJobs)
    .mockRejectedValueOnce(new ApiError(500, 'Beklenmeyen bir hata oluştu.'))
    .mockResolvedValueOnce(createPage(1, false));
  const user = userEvent.setup();
  await renderScreen();

  expect(await screen.findByText('Bir sorun oluştu')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByText('İlan 1')).toBeOnTheScreen();
});
