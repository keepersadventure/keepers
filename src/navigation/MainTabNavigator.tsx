import React, {useCallback} from 'react';
import {View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useIsFocused} from '@react-navigation/native';
import {showToast} from '../alerts';
import {CommunityFeedScreen} from '../screens/community/CommunityFeedScreen';
import {HomeScreen} from '../screens/home/HomeScreen';
import {SettingsScreen} from '../screens/settings/SettingsScreen';
import {TripsScreen} from '../screens/trips/TripsScreen';
import {useTabRootDoubleBack} from './backNavigation';
import {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function CreatePlaceholder() {
  return <View style={{flex: 1}} />;
}

export function MainTabNavigator() {
  const isFocused = useIsFocused();
  const onFirstBack = useCallback(() => {
    showToast({
      type: 'info',
      message: 'Press back again to exit',
      duration: 2000,
    });
  }, []);
  useTabRootDoubleBack(onFirstBack, isFocused);

  return (
    <Tab.Navigator
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{tabBarLabel: 'Home'}}
      />
      <Tab.Screen
        name="Explore"
        component={TripsScreen}
        options={{tabBarLabel: 'Explore'}}
      />
      <Tab.Screen
        name="Create"
        component={CreatePlaceholder}
        options={{tabBarLabel: ''}}
        listeners={{
          tabPress: e => {
            e.preventDefault();
          },
        }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityFeedScreen}
        options={{tabBarLabel: 'Community'}}
      />
      <Tab.Screen
        name="Profile"
        component={SettingsScreen}
        options={{tabBarLabel: 'Profile'}}
      />
    </Tab.Navigator>
  );
}
