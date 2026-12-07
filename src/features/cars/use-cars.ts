import { useEffect, useState } from 'react';

import { getCar, searchCars } from './api';
import type { Car } from './types';

export function useCar(id: string | null | undefined) {
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  useEffect(() => {
    let active = true;
    if (!id) {
      setCar(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getCar(id).then((result) => {
      if (active) {
        setCar(result);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);
  return { car, loading };
}

export function useCarSearch(query: string) {
  const [cars, setCars] = useState<Car[]>([]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      searchCars(query).then((result) => active && setCars(result));
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);
  return cars;
}
