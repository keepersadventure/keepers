import {
  DRAWER_SECTIONS,
  isRangerRole,
} from '../src/navigation/drawerDestinations';

describe('drawerDestinations', () => {
  test('keeps drawer destinations off the bottom tab bar', () => {
    const labels = DRAWER_SECTIONS.flatMap(section =>
      section.items.map(item => item.label),
    );
    expect(labels).toEqual(
      expect.arrayContaining([
        'My Trips',
        'My Garage',
        'Explorer Map',
        'Adventure Passport',
        'Adventure Intelligence',
        'Ranger Hub',
        'Recovery Assist',
        'Members',
        'Trip Chats',
        'Gallery',
        'Marketplace',
        'Academy',
        'Rewards',
        'My Progress',
        'Sponsors',
        'Settings',
        'About Keepers',
      ]),
    );
    expect(labels).not.toContain('Home');
    expect(labels).not.toContain('Explore');
    expect(labels).not.toContain('Community');
    expect(labels).not.toContain('Profile');
    expect(labels.join(' ')).not.toMatch(/admin portal/i);
    expect(labels.join(' ')).not.toMatch(/live convoy/i);
    expect(labels).not.toContain('Radar');
  });

  test('Ranger Hub is role-gated', () => {
    const ranger = DRAWER_SECTIONS.flatMap(s => s.items).find(
      item => item.id === 'ranger-hub',
    );
    expect(ranger?.rangerOnly).toBe(true);
    expect(
      isRangerRole(code => code === 'marshall' || code === 'pre_marshall'),
    ).toBe(true);
    expect(isRangerRole(() => false)).toBe(false);
  });

  test('groups destinations into the expected sections', () => {
    expect(DRAWER_SECTIONS.map(section => section.id)).toEqual([
      'adventures',
      'community',
      'club',
      'account',
    ]);
  });
});
