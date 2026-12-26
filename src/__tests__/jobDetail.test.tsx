import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { ApiError, ConnectionError } from '@/api/errors';
import { fetchJob } from '@/api/jobs';
import type { Job, JobSummary } from '@/api/types';
import JobDetailScreen from '@/app/job/[id]';
import { JobCard } from '@/components/JobCard';
import { useFavorites } from '@/store/favorites';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: '7' }),
  useRouter: () => ({ push: jest.fn(), dismissTo: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('@/api/jobs');

/** Önbellek zamanlayıcısı kurulmaz; yoksa Jest testler bitince beş dakika kapanmaz. */
const QUERY_OPTIONS = { defaultOptions: { queries: { retry: false, gcTime: Infinity } } };

const summary: JobSummary = {
  id: 7,
  title: 'Mobil Geliştirici',
  company: 'Örnek Yazılım',
  city: 'İzmir',
  workType: 'Staj',
  postedAt: '2026-12-20',
  salaryRange: null,
};
const job: Job = { ...summary, description: 'Ekiple uygulama geliştirme.', requirements: ['React'] };

/** Her çağrıda yeni bir istemci: uygulamanın yeniden açılması gibi, bellekte ilan yoktur. */
const renderWithNewClient = (element: React.ReactElement) =>
  render(
    <QueryClientProvider client={new QueryClient(QUERY_OPTIONS)}>{element}</QueryClientProvider>,
  );

beforeEach(() => {
  jest.mocked(fetchJob).mockReset();
  useFavorites.setState({ favorites: {} });
});

test('listeden eklenen favorinin detayı bağlantı yokken de açılır', async () => {
  jest.mocked(fetchJob).mockResolvedValue(job);
  const user = userEvent.setup();
  const list = await renderWithNewClient(<JobCard job={summary} />);
  await user.press(screen.getByRole('button', { name: 'Favorilere ekle' }));
  await waitFor(() => expect(useFavorites.getState().favorites[7].job).toEqual(job));
  await list.unmount();

  jest.mocked(fetchJob).mockRejectedValue(new ConnectionError());
  await renderWithNewClient(<JobDetailScreen />);

  expect(await screen.findByText(/^Bağlantı yok/)).toBeOnTheScreen();
  expect(screen.getByText('Ekiple uygulama geliştirme.')).toBeOnTheScreen();
});

test('sunucu hata verince favorinin kayıtlı detayı gösterilir', async () => {
  useFavorites.setState({ favorites: { 7: { job, addedAt: 1, isClosed: false } } });
  jest.mocked(fetchJob).mockRejectedValue(new ApiError(500, 'Beklenmeyen bir hata oluştu.'));
  await renderWithNewClient(<JobDetailScreen />);

  expect(await screen.findByText(/^İlan güncellenemedi/)).toBeOnTheScreen();
  expect(screen.getByText('Ekiple uygulama geliştirme.')).toBeOnTheScreen();
});

test('favorinin kayıtlı detayı sunucunun cevabı beklenmeden gösterilir', async () => {
  useFavorites.setState({ favorites: { 7: { job, addedAt: 1, isClosed: false } } });
  jest.mocked(fetchJob).mockReturnValue(new Promise(() => {}));
  await renderWithNewClient(<JobDetailScreen />);

  expect(screen.getByText('Ekiple uygulama geliştirme.')).toBeOnTheScreen();
});

test('favori açıkken yayından kaldırıldığı öğrenilince kayıtlı detay gizlenir', async () => {
  useFavorites.setState({ favorites: { 7: { job, addedAt: 1, isClosed: false } } });
  jest.mocked(fetchJob).mockRejectedValue(new ApiError(410, 'Bu ilan yayından kaldırıldı.'));
  await renderWithNewClient(<JobDetailScreen />);

  expect(await screen.findByText('Bu ilan yayından kaldırıldı')).toBeOnTheScreen();
  expect(screen.queryByText('Ekiple uygulama geliştirme.')).not.toBeOnTheScreen();
});

test('kaldırıldığı bilinen favori bağlantı yokken açık ilan gibi gösterilmez', async () => {
  useFavorites.setState({ favorites: { 7: { job, addedAt: 1, isClosed: true } } });
  jest.mocked(fetchJob).mockRejectedValue(new ConnectionError());
  await renderWithNewClient(<JobDetailScreen />);

  expect(await screen.findByText('Bu ilan yayından kaldırıldı')).toBeOnTheScreen();
  expect(screen.queryByText('Ekiple uygulama geliştirme.')).not.toBeOnTheScreen();
});

test('favori olmayan ilan bağlantı yokken hata mesajı gösterir', async () => {
  jest.mocked(fetchJob).mockRejectedValue(new ConnectionError());
  await renderWithNewClient(<JobDetailScreen />);

  expect(await screen.findByText('Bağlantı kurulamadı')).toBeOnTheScreen();
});
