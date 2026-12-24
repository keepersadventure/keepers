jest.mock('@react-native-community/geolocation', () => ({
  __esModule: true,
  default: {
    requestAuthorization: jest.fn(),
    getCurrentPosition: jest.fn(),
  },
}));

import Geolocation from '@react-native-community/geolocation';
import {
  getCurrentCoordinates,
  isLocationPermissionDenied,
  locationErrorMessage,
} from '../src/adventure/locationPermissions';

const getCurrentPosition = Geolocation.getCurrentPosition as jest.Mock;

describe('radar location helpers', () => {
  beforeEach(() => {
    getCurrentPosition.mockReset();
  });

  test('uses a coarse cached reading first', async () => {
    getCurrentPosition.mockImplementation((success: (pos: unknown) => void) => {
      success({coords: {latitude: 25.2, longitude: 55.3}});
    });

    await expect(getCurrentCoordinates()).resolves.toEqual({
      latitude: 25.2,
      longitude: 55.3,
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(getCurrentPosition.mock.calls[0][2]).toMatchObject({
      enableHighAccuracy: false,
    });
  });

  test('falls back to high accuracy when coarse lookup fails', async () => {
    getCurrentPosition
      .mockImplementationOnce(
        (_success: unknown, error: (err: {code: number}) => void) => {
          error({code: 3, message: 'The location request timed out.'});
        },
      )
      .mockImplementationOnce((success: (pos: unknown) => void) => {
        success({coords: {latitude: 24.4, longitude: 54.3}});
      });

    await expect(getCurrentCoordinates()).resolves.toEqual({
      latitude: 24.4,
      longitude: 54.3,
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(getCurrentPosition.mock.calls[1][2]).toMatchObject({
      enableHighAccuracy: true,
    });
  });

  test('does not retry after permission is denied', async () => {
    const denied = {code: 1, message: 'User denied access to location services.'};
    getCurrentPosition.mockImplementation(
      (_success: unknown, error: (err: typeof denied) => void) => {
        error(denied);
      },
    );

    await expect(getCurrentCoordinates()).rejects.toEqual(denied);
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(isLocationPermissionDenied(denied)).toBe(true);
    expect(locationErrorMessage({code: 2})).toMatch(/Location Services/);
  });
});
