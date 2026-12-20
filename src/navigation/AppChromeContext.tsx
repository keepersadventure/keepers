import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {Keyboard, Platform} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  appTabBarOffset,
  isAppChromeHidden,
  isAppTabRoot,
} from './appChrome';

type NavState = {
  index?: number;
  routes?: Array<{name?: string; state?: NavState}>;
};

type AppChromeValue = {
  routeName: string;
  headerVisible: boolean;
  tabBarVisible: boolean;
  /** Stack screens sit under the persistent tab bar and need extra scroll room. */
  contentInset: number;
  tabBarOffset: number;
};

const AppChromeContext = createContext<AppChromeValue | null>(null);

function focusedRouteName(state: NavState | undefined): string {
  if (!state?.routes?.length) return 'Home';
  const route = state.routes[state.index ?? 0];
  if (route?.state) return focusedRouteName(route.state);
  if (route?.name === 'Main') return 'Home';
  return route?.name || 'Home';
}

export function AppChromeProvider({children}: {children: React.ReactNode}) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [routeName, setRouteName] = useState('Home');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const sync = () => {
      const state = navigation.getState?.() as NavState | undefined;
      setRouteName(focusedRouteName(state));
    };
    sync();
    const unsub = navigation.addListener?.('state', sync);
    return unsub;
  }, [navigation]);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const value = useMemo<AppChromeValue>(() => {
    const hidden = isAppChromeHidden(routeName);
    const tabBarOffset = appTabBarOffset(insets.bottom);
    const tabBarVisible = !hidden && !keyboardVisible;
    return {
      routeName,
      headerVisible: !hidden,
      tabBarVisible,
      tabBarOffset,
      contentInset:
        tabBarVisible && !isAppTabRoot(routeName) ? tabBarOffset : 0,
    };
  }, [insets.bottom, keyboardVisible, routeName]);

  return (
    <AppChromeContext.Provider value={value}>
      {children}
    </AppChromeContext.Provider>
  );
}

export function useAppChromeOptional(): AppChromeValue | null {
  return useContext(AppChromeContext);
}

export function useAppTabBarOffset(): number {
  const chrome = useAppChromeOptional();
  if (!chrome?.tabBarVisible) return 0;
  return chrome.tabBarOffset;
}
