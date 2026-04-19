import { env } from '../config/env';

export interface Coords {
  lat: number;
  lng: number;
}

export interface GeocodeResult extends Coords {
  formattedAddress?: string;
  city?: string;
  district?: string;
}

/**
 * Convert a free-form address string into lat/lng via Google Maps Geocoding API.
 * Requires GOOGLE_MAPS_API_KEY. Returns null if no API key is configured or no result.
 */
export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  if (!env.googleMapsApiKey) return null;
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', env.googleMapsApiKey);
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    status: string;
    results: Array<{
      formatted_address: string;
      geometry: { location: { lat: number; lng: number } };
      address_components: Array<{ long_name: string; types: string[] }>;
    }>;
  };
  if (data.status !== 'OK' || !data.results.length) return null;
  const first = data.results[0];
  const getComponent = (type: string): string | undefined =>
    first.address_components.find((c) => c.types.includes(type))?.long_name;
  return {
    lat: first.geometry.location.lat,
    lng: first.geometry.location.lng,
    formattedAddress: first.formatted_address,
    city: getComponent('locality') ?? getComponent('postal_town'),
    district: getComponent('administrative_area_level_2'),
  };
}
