import {IconName} from '../components';
import {MainTabParamList, RootStackParamList} from './types';

export type DrawerNavTarget =
  | {
      kind: 'tab';
      tab: keyof MainTabParamList;
      params?: MainTabParamList[keyof MainTabParamList];
    }
  | {
      kind: 'stack';
      screen: keyof RootStackParamList;
      params?: object;
    };

export type DrawerItemConfig = {
  id: string;
  label: string;
  icon: IconName;
  target: DrawerNavTarget;
  /** Hide unless the member has a Ranger / Pre-Ranger / admin role. */
  rangerOnly?: boolean;
};

export type DrawerSectionConfig = {
  id: string;
  title: string;
  items: DrawerItemConfig[];
};

/**
 * Drawer destinations that are not already on the bottom tab bar
 * (Home, Explore, Community, Profile). Live Convoy opens from a trip.
 */
export const DRAWER_SECTIONS: DrawerSectionConfig[] = [
  {
    id: 'adventures',
    title: 'Adventures',
    items: [
      {
        id: 'my-trips',
        label: 'My Trips',
        icon: 'trips',
        target: {kind: 'tab', tab: 'Explore', params: {tab: 'mine'}},
      },
      {
        id: 'my-garage',
        label: 'My Garage',
        icon: 'car',
        target: {kind: 'stack', screen: 'Garage'},
      },
      {
        id: 'explorer-map',
        label: 'Explorer Map',
        icon: 'map-pin',
        target: {kind: 'stack', screen: 'ExplorerMap'},
      },
      {
        id: 'adventure-passport',
        label: 'Adventure Passport',
        icon: 'badge',
        target: {kind: 'stack', screen: 'AdventurePassport'},
      },
      {
        id: 'ranger-hub',
        label: 'Ranger Hub',
        icon: 'star',
        rangerOnly: true,
        target: {kind: 'stack', screen: 'MarshallHub'},
      },
      {
        id: 'adventure-intelligence',
        label: 'Adventure Intelligence',
        icon: 'eye',
        target: {kind: 'stack', screen: 'AdventureIntelligenceHub'},
      },
      {
        id: 'recovery',
        label: 'Recovery Assist',
        icon: 'phone',
        target: {kind: 'stack', screen: 'RecoveryAssist'},
      },
    ],
  },
  {
    id: 'community',
    title: 'Community',
    items: [
      {
        id: 'members',
        label: 'Members',
        icon: 'users',
        target: {kind: 'stack', screen: 'MembersDirectory'},
      },
      {
        id: 'chat',
        label: 'Trip Chats',
        icon: 'mail',
        target: {kind: 'stack', screen: 'ChatInbox'},
      },
      {
        id: 'gallery',
        label: 'Gallery',
        icon: 'camera',
        target: {kind: 'stack', screen: 'Gallery'},
      },
      {
        id: 'marketplace',
        label: 'Marketplace',
        icon: 'car',
        target: {kind: 'stack', screen: 'MarketplaceHome'},
      },
    ],
  },
  {
    id: 'club',
    title: 'Club',
    items: [
      {
        id: 'academy',
        label: 'Academy',
        icon: 'book',
        target: {kind: 'stack', screen: 'AcademyHub'},
      },
      {
        id: 'rewards',
        label: 'Rewards',
        icon: 'star',
        target: {kind: 'stack', screen: 'RewardsHub'},
      },
      {
        id: 'progress',
        label: 'My Progress',
        icon: 'badge',
        target: {kind: 'stack', screen: 'MyProgress'},
      },
      {
        id: 'sponsors',
        label: 'Sponsors',
        icon: 'globe',
        target: {kind: 'stack', screen: 'Sponsors'},
      },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        icon: 'settings',
        target: {kind: 'tab', tab: 'Profile'},
      },
      {
        id: 'about',
        label: 'About Keepers',
        icon: 'about',
        target: {kind: 'stack', screen: 'About'},
      },
    ],
  },
];

export function isRangerRole(hasRole: (code: string) => boolean): boolean {
  return (
    hasRole('marshall') ||
    hasRole('pre_marshall') ||
    hasRole('admin') ||
    hasRole('super_admin')
  );
}
