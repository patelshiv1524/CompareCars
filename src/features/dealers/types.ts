/** Dealer search shapes. Data comes from OpenStreetMap (free, no key). */

export type Dealer = {
  id: string;
  name: string;
  /** Street address when OpenStreetMap has one, otherwise undefined. */
  address?: string;
  phone?: string;
  website?: string;
  lat: number;
  lng: number;
  distanceKm: number;
  /** Google Maps search for this dealer: opens its listing with reviews, free for us. */
  mapsUrl: string;
};

export type DealerOrigin = { lat: number; lng: number; label: string };

export type DealerErrorCode = 'invalid_request' | 'not_found_location' | 'busy' | 'network' | 'permission';

export type DealerResult =
  | { status: 'ok'; origin: DealerOrigin; dealer: Dealer; others: Dealer[] }
  | { status: 'none'; origin: DealerOrigin }
  | { status: 'error'; error: DealerErrorCode; /** i18n key */ message: string; vars?: Record<string, string> };
