import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as Location from 'expo-location';

export interface Coords {
  lat: number;
  lng: number;
}

interface LocationContextValue {
  coords: Coords | null;
  city: string | null;
  radius: number;
  permissionStatus: Location.PermissionStatus | null;
  setRadius: (r: number) => void;
  refresh: () => Promise<void>;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }): JSX.Element {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [radius, setRadius] = useState<number>(10000);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);

  const load = async (): Promise<void> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({});
      const next: Coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(next);
      try {
        const rev = await Location.reverseGeocodeAsync(pos.coords);
        const first = rev[0];
        if (first) setCity(first.city ?? first.subregion ?? first.region ?? null);
      } catch {
        // ignore reverse geocode failures
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <LocationContext.Provider
      value={{ coords, city, radius, permissionStatus, setRadius, refresh: load }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationCtx(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationCtx must be used within LocationProvider');
  return ctx;
}
