import {
  canCancelRegistration,
  canJoinTrip,
  discoveryStatus,
  isMyTripCancelled,
  isMyTripCompletedAdventure,
  isMyTripOngoing,
  isMyTripUpcoming,
  isTripOngoing,
  spotsRemaining,
} from '../src/utils/tripPresentation';
import type {MemberTripHistoryItem, Trip} from '../src/types';

function baseTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: 't1',
    title: 'Desert Run',
    description: '',
    destination: 'Liwa',
    meetingPoint: '',
    date: '2026-11-30',
    time: '13:00',
    difficulty: 'moderate',
    category: 'Desert',
    tripType: 'drive',
    requiredMembership: 'Junior',
    minTripsRequired: 0,
    coverImage: '',
    gallery: [],
    maxParticipants: 4,
    registeredCount: 2,
    pendingCount: 1,
    vehicleRequirements: '',
    instructions: '',
    location: {label: '', latitude: null, longitude: null},
    organizer: {name: 'Marshall', role: 'Marshall', avatar: '', phone: ''},
    participants: [],
    status: 'upcoming',
    publishStatus: 'published',
    registrationOpen: true,
    ...overrides,
  } as Trip;
}

function history(overrides: Partial<MemberTripHistoryItem> = {}): MemberTripHistoryItem {
  return {
    tripId: 't1',
    title: 'Desert Run',
    destination: 'Liwa',
    date: '2026-11-30',
    time: '13:00',
    status: 'published',
    registrationStatus: 'registered',
    attendanceStatus: 'upcoming',
    rating: null,
    ...overrides,
  };
}

describe('trip lifecycle presentation', () => {
  const beforeStart = new Date(2026, 10, 30, 12, 0, 0);
  const afterStart = new Date(2026, 10, 30, 13, 5, 0);

  it('counts pending seats toward capacity', () => {
    const trip = baseTrip({registeredCount: 2, pendingCount: 2, maxParticipants: 4});
    expect(spotsRemaining(trip)).toBe(0);
    expect(canJoinTrip(trip, beforeStart)).toBe(false);
    expect(discoveryStatus(trip)).toBe('fully_booked');
  });

  it('blocks join and cancel from contradictory historical actions', () => {
    const closed = baseTrip({registrationClosed: true, registrationOpen: false});
    expect(canJoinTrip(closed, beforeStart)).toBe(false);
    expect(discoveryStatus(closed)).toBe('registration_closed');

    const registered = baseTrip({status: 'registered'});
    expect(canCancelRegistration(registered, beforeStart)).toBe(true);
    expect(canCancelRegistration(registered, afterStart)).toBe(false);
    expect(isTripOngoing(registered, afterStart)).toBe(true);

    const completed = baseTrip({
      status: 'registered',
      publishStatus: 'completed',
    });
    expect(canJoinTrip(completed, beforeStart)).toBe(false);
    expect(canCancelRegistration(completed, beforeStart)).toBe(false);
  });

  it('separates my trips into upcoming, ongoing, completed, and cancelled', () => {
    expect(isMyTripUpcoming(history(), beforeStart)).toBe(true);
    expect(isMyTripOngoing(history(), afterStart)).toBe(true);
    expect(
      isMyTripCompletedAdventure(
        history({attendanceStatus: 'on_time', attended: true, status: 'completed'}),
      ),
    ).toBe(true);
    expect(
      isMyTripCompletedAdventure(
        history({
          attendanceStatus: 'registered',
          attended: null,
          status: 'completed',
        }),
      ),
    ).toBe(false);
    expect(isMyTripCancelled(history({status: 'cancelled'}))).toBe(true);
    expect(
      isMyTripCancelled(history({registrationStatus: 'cancelled'})),
    ).toBe(true);
  });
});
