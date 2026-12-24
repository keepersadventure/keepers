import {PermissionsAndroid, Platform} from 'react-native';

export type LocationPermissionState =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

type GeolocationErrorLike = {
  code?: number;
  message?: string;
};

const LOCATION_DENIED = 1;

function getGeolocation() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('@react-native-community/geolocation').default;
}

export async function requestForegroundLocationPermission(): Promise<LocationPermissionState> {
  if (Platform.OS === 'android') {
    try {
      const fine = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location access',
          message:
            'Keepers uses your location for route recording, Radar conditions, live convoy (opt-in), and recovery assist — only when you start those features.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );
      if (fine === PermissionsAndroid.RESULTS.GRANTED) return 'granted';
      if (fine === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) return 'blocked';
      return 'denied';
    } catch {
      return 'unavailable';
    }
  }

  // iOS: Geolocation.requestAuthorization handles the system prompt when the
  // usage description is set. We treat "attempt" as granted until a watch fails.
  try {
    const Geolocation = getGeolocation();
    if (typeof Geolocation.requestAuthorization === 'function') {
      Geolocation.requestAuthorization();
    }
    return 'granted';
  } catch {
    return 'unavailable';
  }
}

function readPosition(pos: {
  coords?: {latitude?: number; longitude?: number};
}): Coordinates {
  const latitude = Number(pos?.coords?.latitude);
  const longitude = Number(pos?.coords?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw {code: 2, message: 'Unable to retrieve location.'};
  }
  return {latitude, longitude};
}

function getPosition(options: {
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
}): Promise<Coordinates> {
  const Geolocation = getGeolocation();
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (pos: {coords?: {latitude?: number; longitude?: number}}) => {
        try {
          resolve(readPosition(pos));
        } catch (err) {
          reject(err);
        }
      },
      reject,
      options,
    );
  });
}

export function isLocationPermissionDenied(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      (error as GeolocationErrorLike).code === LOCATION_DENIED,
  );
}

export function locationErrorMessage(error: unknown): string {
  if (isLocationPermissionDenied(error)) {
    return 'Allow location access or open Radar from a route/trip with coordinates.';
  }
  if (error && typeof error === 'object') {
    const code = (error as GeolocationErrorLike).code;
    if (code === 3) {
      return 'Location request timed out. Turn on Location Services and try again.';
    }
    if (code === 2) {
      return 'Unable to retrieve location. Turn on Location Services and try again.';
    }
    const message = (error as GeolocationErrorLike).message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return 'Unable to retrieve location. Turn on Location Services and try again.';
}

/**
 * Weather Radar only needs a coarse fix. High-accuracy GPS often times out on
 * simulator and indoors, so try a cached/network reading first.
 */
export async function getCurrentCoordinates(): Promise<Coordinates> {
  try {
    return await getPosition({
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 5 * 60 * 1000,
    });
  } catch (firstError) {
    if (isLocationPermissionDenied(firstError)) {
      throw firstError;
    }
    return getPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  }
}

/**
 * Background location is NOT claimed as working unless OS permissions and
 * platform config are complete. This helper only documents the gate.
 */
export function isBackgroundLocationClaimed(): boolean {
  return false;
}
