import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useAuthStore } from '../../store/authStore';

const { width, height } = Dimensions.get('window');

type Props = { navigation: StackNavigationProp<AuthStackParamList, 'Splash'> };

function RibbonIcon() {
  return (
    <Svg width={80} height={100} viewBox="0 0 80 100">
      <Path
        d="M40 5 C20 5, 10 20, 10 35 C10 55, 30 65, 40 80 C50 65, 70 55, 70 35 C70 20, 60 5, 40 5Z"
        fill={Colors.primaryLight}
        opacity={0.9}
      />
      <Path
        d="M40 80 L32 100 L40 92 L48 100 Z"
        fill={Colors.primaryLight}
        opacity={0.8}
      />
      <Path
        d="M40 5 C25 5, 15 20, 15 35 C15 52, 30 62, 40 75"
        stroke={Colors.primary}
        strokeWidth={2}
        fill="none"
        opacity={0.6}
      />
    </Svg>
  );
}

function LoadingDots() {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600 - i * 200),
        ])
      )
    );
    Animated.parallel(animations).start();
  }, []);

  return (
    <View style={styles.dotsContainer}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[styles.dot, { opacity: dot, transform: [{ scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
        />
      ))}
    </View>
  );
}

export default function SplashScreen({ navigation }: Props) {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const { restoreSession, isAuthenticated } = useAuthStore();

  useEffect(() => {
    Animated.spring(logoScale, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }, 600);

    const init = async () => {
      await restoreSession();
    };
    init();

    const timer = setTimeout(() => {
      navigation.replace('Landing');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="45%" r="35%">
            <Stop offset="0%" stopColor={Colors.primary} stopOpacity="0.15" />
            <Stop offset="100%" stopColor={Colors.primary} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={width / 2} cy={height * 0.45} r={width * 0.4} fill="url(#glow)" />
      </Svg>

      <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
        <RibbonIcon />
      </Animated.View>

      <Animated.View style={[styles.textContainer, { opacity: taglineOpacity }]}>
        <Text style={styles.appName}>BreastCare AI</Text>
        <Text style={styles.tagline}>YOUR HEALTH, YOUR AWARENESS</Text>
      </Animated.View>

      <View style={styles.bottomContainer}>
        <LoadingDots />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
  },
  appName: {
    fontFamily: FontFamily.display,
    fontSize: 32,
    color: Colors.primaryLight,
    letterSpacing: 0.5,
  },
  tagline: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textHint,
    letterSpacing: 2,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 60,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
});
