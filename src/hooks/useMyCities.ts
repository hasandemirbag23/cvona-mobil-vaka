import { useMyCitiesStore } from '@/store/myCities';

import { useCities } from './useCities';

/** Kullanıcı listesini düzenleyene kadar API'deki bütün şehirler gösterilir. */
export function useMyCities() {
  const { data: allCities = [], isError, refetch } = useCities();
  const savedCities = useMyCitiesStore((state) => state.cities);
  const setCities = useMyCitiesStore((state) => state.setCities);
  const cities = savedCities ?? allCities;

  return {
    cities,
    otherCities: allCities.filter((city) => !cities.includes(city)),
    allCities,
    isError,
    refetch,
    add: (city: string) => setCities([...cities, city]),
    remove: (city: string) => setCities(cities.filter((name) => name !== city)),
    move: (city: string, index: number) => {
      const others = cities.filter((name) => name !== city);
      const target = Math.min(Math.max(index, 0), others.length);
      setCities([...others.slice(0, target), city, ...others.slice(target)]);
    },
  };
}
