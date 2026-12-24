import { getJson } from '@/api/client';
import { fetchJobs } from '@/api/jobs';

jest.mock('@/api/client');

const FILTERS = { search: 'mobil', city: 'İzmir', workType: 'Staj' } as const;

/** Her sayfada bir staj, bir tam zamanlı ilan bulunan iki sayfalık bir API. */
function mockTwoPages() {
  jest.mocked(getJson).mockImplementation(async (path) => {
    const page = Number(/page=(\d+)/.exec(path)?.[1]);
    const items = [
      { id: page * 10, workType: 'Staj' },
      { id: page * 10 + 1, workType: 'Tam zamanlı' },
    ];
    return { items, page, pageSize: 50, totalCount: 4, hasNext: page < 2 };
  });
}

test('çalışma şekli seçilince uygun ilanlar sonraki sayfalardan da toplanır', async () => {
  mockTwoPages();

  const result = await fetchJobs(FILTERS, 1);

  expect(result.items.map((job) => job.id)).toEqual([10, 20]);
  expect(result.hasNext).toBe(false);
});

test('çalışma şekliyle birlikte arama ve şehir de API’ye gönderilir', async () => {
  mockTwoPages();

  await fetchJobs(FILTERS, 1);

  const path = jest.mocked(getJson).mock.calls[0][0];
  expect(path).toContain('search=mobil');
  expect(path).toContain(`city=${encodeURIComponent('İzmir')}`);
});
