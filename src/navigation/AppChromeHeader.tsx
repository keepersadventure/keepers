import React from 'react';
import {View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AppHeader} from '../components/AppHeader';
import {useThemeColors} from '../theme';
import {useAppChromeOptional} from './AppChromeContext';

export function AppChromeHeader() {
  const chrome = useAppChromeOptional();
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  if (!chrome?.headerVisible) return null;

  return (
    <View style={{paddingTop: insets.top, backgroundColor: theme.bg}}>
      <AppHeader />
    </View>
  );
}
