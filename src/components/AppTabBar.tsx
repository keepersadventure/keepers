import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {CommonActions, useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, radii, shadows, spacing, useThemeColors} from '../theme';
import {
  APP_TAB_BAR_HEIGHT,
  APP_TAB_BAR_MIN_OFFSET,
} from '../navigation/appChrome';
import {useAppChromeOptional} from '../navigation/AppChromeContext';
import {useAppDrawer} from '../navigation/DrawerContext';
import {MainTabParamList, RootStackParamList} from '../navigation/types';
import {Icon, IconName} from './Icon';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

type TabKey = Exclude<keyof MainTabParamList, 'Create'>;

const TABS: Array<{key: TabKey; label: string; icon: IconName}> = [
  {key: 'Home', label: 'Home', icon: 'home'},
  {key: 'Explore', label: 'Explore', icon: 'search'},
  {key: 'Community', label: 'Community', icon: 'users'},
  {key: 'Profile', label: 'Profile', icon: 'user'},
];

export function AppTabBar() {
  const chrome = useAppChromeOptional();
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();
  const {openCreateSheet} = useAppDrawer();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!chrome?.tabBarVisible) return null;

  const activeTab = TABS.some(tab => tab.key === chrome.routeName)
    ? chrome.routeName
    : null;
  const activeColor = theme.accent;
  const inactiveColor = theme.dark ? colors.greige : colors.stone;

  const goTab = (tab: TabKey) => {
    navigation.dispatch(
      CommonActions.navigate({
        name: 'Main',
        params: {screen: tab},
      }),
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {bottom: Math.max(insets.bottom, APP_TAB_BAR_MIN_OFFSET)},
      ]}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.dark
              ? 'rgba(18,18,18,0.78)'
              : 'rgba(18,18,18,0.92)',
          },
        ]}>
        {TABS.slice(0, 2).map(tab => (
          <TabItem
            key={tab.key}
            label={tab.label}
            icon={tab.icon}
            focused={activeTab === tab.key}
            color={activeTab === tab.key ? activeColor : inactiveColor}
            onPress={() => goTab(tab.key)}
          />
        ))}

        <Pressable
          onPress={openCreateSheet}
          accessibilityRole="button"
          accessibilityLabel="Create"
          style={styles.createHit}>
          <View style={styles.createBtn}>
            <Icon name="plus" size={26} color={colors.ivory} strokeWidth={2} />
          </View>
        </Pressable>

        {TABS.slice(2).map(tab => (
          <TabItem
            key={tab.key}
            label={tab.label}
            icon={tab.icon}
            focused={activeTab === tab.key}
            color={activeTab === tab.key ? activeColor : inactiveColor}
            onPress={() => goTab(tab.key)}
          />
        ))}
      </View>
    </View>
  );
}

function TabItem({
  label,
  icon,
  focused,
  color,
  onPress,
}: {
  label: string;
  icon: IconName;
  focused: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{selected: focused}}
      style={styles.item}>
      <View
        style={[
          styles.iconWrap,
          focused && {
            backgroundColor: 'rgba(255,107,0,0.18)',
            borderColor: 'rgba(255,107,0,0.35)',
          },
        ]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.label, {color}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 20,
  },
  bar: {
    height: APP_TAB_BAR_HEIGHT,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 8,
    ...shadows.float,
    elevation: 12,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.4,
    fontWeight: '600',
  },
  createHit: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    top: -18,
  },
  createBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.18)',
    ...shadows.float,
  },
});
