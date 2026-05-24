import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import pricingData from '@/data/pricing-data.json';

type PricingMap = Record<string, Record<string, number>>; // flavourName -> size -> price

interface PricingContextType {
  location: string | null;
  setLocation: (loc: string) => void;
  pricingMap: PricingMap;
  loading: boolean;
}

const PricingContext = createContext<PricingContextType>({
  location: null,
  setLocation: () => {},
  pricingMap: {},
  loading: true,
});

export const PricingProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocationState] = useState<string | null>(() => {
    try {
      return localStorage.getItem('cakeroom_location') || 'barbil';
    } catch {
      return 'barbil';
    }
  });
  const [pricingMap, setPricingMap] = useState<PricingMap>({});
  const [loading, setLoading] = useState(true);

  const setLocation = (loc: string) => {
    try {
      localStorage.setItem('cakeroom_location', loc);
    } catch (e) {
      console.warn('Failed to save location to localStorage:', e);
    }
    setLocationState(loc);
  };

  useEffect(() => {
    function resolvePricing() {
      const currentCity = location || 'barbil';
      const map: PricingMap = {};

      const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

      // Iterate through categories and flavours in the JSON
      Object.values(pricingData.categories).forEach(categoryFlavours => {
        Object.entries(categoryFlavours).forEach(([flavourName, cityPrices]) => {
          // Map bhubaneswar to bbsr since JSON uses the abbreviation
          const jsonCityKey = currentCity === 'bhubaneswar' ? 'bbsr' : currentCity;
          
          // @ts-expect-error - dynamic indexing of JSON
          const pricesForCity = cityPrices[jsonCityKey];
          if (pricesForCity) {
            map[flavourName] = pricesForCity;
            map[normalize(flavourName)] = pricesForCity;
          }
        });
      });

      setPricingMap(map);
      setLoading(false);
    }

    resolvePricing();
  }, [location]);

  return (
    <PricingContext.Provider value={{ location, setLocation, pricingMap, loading }}>
      {children}
    </PricingContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePricing = () => useContext(PricingContext);
