import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {BrandLogo, RemoteImage} from '../../components';
import {images} from '../../data/images';
import {colors, spacing, typography} from '../../theme';
import {
  markSplashStarted,
  SPLASH_EXIT_MS,
  splashElapsedMs,
  splashRemainingHoldMs,
} from './splashTiming';

type SplashScreenProps = {
  /** When true, splash may finish after the minimum hold. */
  canDismiss?: boolean;
  onFinished?: () => void;
};

/** Presentational splash — bootstrap is owned solely by AppContext. */
export function SplashScreen({
  canDismiss = false,
  onFinished,
}: SplashScreenProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const finishedRef = useRef(false);
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroScale = useRef(new Animated.Value(1.08)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoY = useRef(new Animated.Value(16)).current;
  const ruleScale = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(8)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    markSplashStarted();
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (!cancelled) setReduceMotion(enabled);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const elapsed = splashElapsedMs();
    const settleIntro = reduceMotion || elapsed > 1200;

    if (settleIntro) {
      heroOpacity.setValue(1);
      heroScale.setValue(1);
      veilOpacity.setValue(0.78);
      logoOpacity.setValue(1);
      logoScale.setValue(1);
      logoY.setValue(0);
      ruleScale.setValue(1);
      taglineOpacity.setValue(1);
      taglineY.setValue(0);
      return;
    }

    Animated.timing(heroOpacity, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.timing(heroScale, {
      toValue: 1,
      duration: 2400,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    Animated.timing(veilOpacity, {
      toValue: 0.78,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.delay(180),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 780,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoY, {
          toValue: 0,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(ruleScale, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(taglineY, {
          toValue: 0,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [
    heroOpacity,
    heroScale,
    logoOpacity,
    logoScale,
    logoY,
    reduceMotion,
    ruleScale,
    taglineOpacity,
    taglineY,
    veilOpacity,
  ]);

  useEffect(() => {
    if (!canDismiss || !onFinished || finishedRef.current) {
      return;
    }

    const waitMs = splashRemainingHoldMs();
    const timer = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: reduceMotion ? 160 : SPLASH_EXIT_MS,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }).start(({finished}) => {
        if (!finished || finishedRef.current) return;
        finishedRef.current = true;
        onFinished();
      });
    }, waitMs);

    return () => clearTimeout(timer);
  }, [canDismiss, onFinished, reduceMotion, screenOpacity]);

  return (
    <Animated.View
      style={[styles.root, {opacity: screenOpacity}]}
      accessibilityRole="image"
      accessibilityLabel="Keepers Adventures">
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {opacity: heroOpacity, transform: [{scale: heroScale}]},
        ]}>
        <RemoteImage uri={images.hero.splash} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.overlay, {opacity: veilOpacity}]} />
      <View style={styles.stage}>
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{translateY: logoY}, {scale: logoScale}],
            alignItems: 'center',
          }}>
          <BrandLogo variant="complete" size="lg" tone="dark" />
        </Animated.View>
        <Animated.View
          style={[styles.rule, {transform: [{scaleX: ruleScale}]}]}
        />
        <Animated.View
          style={{
            opacity: taglineOpacity,
            transform: [{translateY: taglineY}],
          }}>
          <Text style={styles.line}>THE ADVENTURE NEVER ENDS</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.black,
  },
  stage: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  rule: {
    width: 72,
    height: 1,
    marginTop: spacing.lg,
    backgroundColor: colors.orange,
  },
  line: {
    ...typography.label,
    textAlign: 'center',
    marginTop: spacing.md,
    color: colors.ivory,
    letterSpacing: 2.4,
  },
});
