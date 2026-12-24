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
    moveUp: (city: string) => {
      const index = cities.indexOf(city);
      if (index < 1) return;
      setCities([...cities.slice(0, index - 1), city, cities[index - 1], ...cities.slice(index + 1)]);
    },
  };
}
