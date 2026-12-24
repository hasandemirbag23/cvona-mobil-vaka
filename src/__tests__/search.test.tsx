import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';

import { fetchCities, fetchJobs } from '@/api/jobs';
import type { JobFilters, JobsPage } from '@/api/types';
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
const QUERY_OPTIONS = { defaultOptions: { queries: { gcTime: Infinity } } };

const SHORT_SEARCH_MS = 2500;
const NORMAL_MS = 300;
const TICK_MS = 50;

function createPage({ search, city }: JobFilters): JobsPage {
  const job = {
    id: 1,
    title: `Sonuç: ${search || 'hepsi'}, ${city ?? 'tüm şehirler'}`,
    company: 'Örnek Yazılım',
    city: city ?? 'Ankara',
    workType: 'Staj',
    postedAt: '2026-12-20',
    salaryRange: null,
  };
  return { items: [job], page: 1, pageSize: 20, totalCount: 1, hasNext: false };
}

/** Örnek API gibi davranır: 1-2 harfli aramalar uzun aramalardan geç cevap verir. */
function fakeFetchJobs(filters: JobFilters): Promise<JobsPage> {
  const isShort = filters.search.length > 0 && filters.search.length <= 2;
  const delay = isShort ? SHORT_SEARCH_MS : NORMAL_MS;
  return new Promise((resolve) => setTimeout(() => resolve(createPage(filters)), delay));
}

/** Saat küçük adımlarla ilerler; React her adımda ekranı günceller ve yeni istek başlatabilir. */
async function wait(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += TICK_MS) {
    await act(() => jest.advanceTimersByTimeAsync(TICK_MS));
  }
}

const type = (text: string) => fireEvent.changeText(screen.getByLabelText('İlan ara'), text);

async function selectCity(city: string) {
  await fireEvent.press(screen.getByRole('button', { name: city }));
}

beforeEach(async () => {
  jest.useFakeTimers();
  jest.mocked(fetchJobs).mockImplementation(fakeFetchJobs);
  jest.mocked(fetchCities).mockResolvedValue(['Ankara', 'İzmir']);

  await render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>
      <JobsScreen />
    </QueryClientProvider>,
  );
  await wait(NORMAL_MS + TICK_MS);
});

afterEach(() => jest.useRealTimers());

test('geç gelen eski arama, son aramanın sonucunun yerine geçmez', async () => {
  await type('a');
  await wait(500);
  await type('yazılım');
  await wait(1000);
  expect(screen.getByText('Sonuç: yazılım, tüm şehirler')).toBeOnTheScreen();

  await wait(SHORT_SEARCH_MS);
  expect(screen.getByText('Sonuç: yazılım, tüm şehirler')).toBeOnTheScreen();
  expect(screen.queryByText('Sonuç: a, tüm şehirler')).not.toBeOnTheScreen();
});

test('yazmaya başlayınca önceki sonuçlar hemen gizlenir', async () => {
  expect(screen.getByText('Sonuç: hepsi, tüm şehirler')).toBeOnTheScreen();

  await type('yazılım');

  expect(screen.queryByText('Sonuç: hepsi, tüm şehirler')).not.toBeOnTheScreen();
  expect(screen.getByLabelText('İlanlar yükleniyor')).toBeOnTheScreen();
});

test('arama ve şehir filtresi birlikte API’ye gönderilir', async () => {
  await type('yazılım');
  await selectCity('İzmir');
  await wait(1000);

  expect(screen.getByText('Sonuç: yazılım, İzmir')).toBeOnTheScreen();
});

test('seçili şehirde sonuç yoksa filtre kaldırılıp aynı arama tüm şehirlerde yapılabilir', async () => {
  jest.mocked(fetchJobs).mockImplementation(async (filters) =>
    filters.city ? { ...createPage(filters), items: [], totalCount: 0 } : createPage(filters),
  );
  await type('mobil');
  await selectCity('İzmir');
  await wait(1000);
  expect(screen.getByText('“mobil” ile eşleşen ilan yok. Seçili filtre: İzmir.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Filtreleri kaldır' }));
  await wait(1000);

  expect(screen.getByText('Sonuç: mobil, tüm şehirler')).toBeOnTheScreen();
});

test('aramaya yazılan şehir adı API’ye şehir filtresi olarak gider', async () => {
  await type('izmir mobil');
  await wait(1000);

  expect(screen.getByText('Sonuç: mobil, İzmir')).toBeOnTheScreen();
});

test('sahneyi yana kaydırınca sıradaki şehrin ilanları gelir', async () => {
  const { width } = Dimensions.get('window');
  await fireEvent.scroll(screen.getByTestId('city-pager'), {
    nativeEvent: { contentOffset: { x: width, y: 0 } },
  });
  await wait(1000);

  expect(screen.getByText('Sonuç: hepsi, Ankara')).toBeOnTheScreen();
});
