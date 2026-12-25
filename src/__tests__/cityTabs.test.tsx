import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { CityTabs } from '@/components/CityTabs';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const CITIES = ['Ankara', 'Bursa', 'İzmir'];
const TAB_WIDTH = 60;
const TAB_STEP = 84;

const getTab = (name: string) => screen.getByRole('button', { name });
const touchAt = (pageX: number) => ({ nativeEvent: { pageX, pageY: 0, touches: [] } });

async function renderTabs() {
  const onMove = jest.fn();
  await render(<CityTabs cities={CITIES} selectedCity={null} onSelect={jest.fn()} onMove={onMove} />);
  for (const [index, city] of CITIES.entries()) {
    const layout = { x: 100 + index * TAB_STEP, y: 0, width: TAB_WIDTH, height: 48 };
    await fireEvent(getTab(city), 'layout', { nativeEvent: { layout } });
  }
  return onMove;
}

async function holdAndDrag(city: string, from: number, to: number) {
  await fireEvent(getTab(city), 'responderGrant', { ...touchAt(from), persist: jest.fn() });
  await act(() => jest.advanceTimersByTime(500));
  await fireEvent(getTab(city), 'touchMove', touchAt(to));
  await fireEvent(getTab(city), 'touchEnd', touchAt(to));
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('basılı tutulan şehir sola sürüklenince başa geçer', async () => {
  const onMove = await renderTabs();
  await holdAndDrag('İzmir', 300, 100);
  expect(onMove).toHaveBeenCalledWith('İzmir', 0);
});

test('basılı tutulan şehir sağdaki şehrin yerine geçer', async () => {
  const onMove = await renderTabs();
  await holdAndDrag('Ankara', 130, 130 + TAB_STEP);
  expect(onMove).toHaveBeenCalledWith('Ankara', 1);
});

test('sürüklemeden bırakılan şehir yerinde kalır', async () => {
  const onMove = await renderTabs();
  await holdAndDrag('Bursa', 200, 200);
  expect(onMove).not.toHaveBeenCalled();
});
