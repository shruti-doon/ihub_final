import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import Svg, { Path, Defs, LinearGradient, Stop, Ellipse } from 'react-native-svg';
import { haptics } from '../../utils/haptics';

const { width, height } = Dimensions.get('window');
type Props = { navigation: StackNavigationProp<AuthStackParamList, 'Landing'> };

const FEATURES = [
  { icon: 'activity' as const, title: 'Risk Assessment', desc: 'Know your personal risk level' },
  { icon: 'search' as const, title: 'Self Examination', desc: 'Guided monthly self-exam' },
  { icon: 'message-circle' as const, title: 'AI Chat', desc: 'Ask any breast health question' },
];

function HeroIllustration() {
  return (
    <Svg width={width} height={height * 0.5} viewBox={`0 0 ${width} ${height * 0.5}`}>
      <Defs>
        <LinearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={Colors.background} />
          <Stop offset="100%" stopColor="#F9EDF0" />
        </LinearGradient>
        <LinearGradient id="fig" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={Colors.primaryDark} />
          <Stop offset="100%" stopColor={Colors.primary} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={width * 0.8} cy={height * 0.1} rx={140} ry={120} fill={Colors.primaryLight} opacity={0.18} />
      {/* Abstract woman silhouette */}
      <Path
        d={`M${width / 2} 30 C${width / 2 - 20} 30, ${width / 2 - 35} 55, ${width / 2 - 35} 80 C${width / 2 - 35} 95, ${width / 2 - 25} 105, ${width / 2} 110 C${width / 2 + 25} 105, ${width / 2 + 35} 95, ${width / 2 + 35} 80 C${width / 2 + 35} 55, ${width / 2 + 20} 30, ${width / 2} 30Z`}
        fill="url(#fig)"
        opacity={0.85}
      />
      <Path
        d={`M${width / 2 - 40} 120 Q${width / 2 - 70} 180 ${width / 2 - 50} 280 L${width / 2 + 50} 280 Q${width / 2 + 70} 180 ${width / 2 + 40} 120 Z`}
        fill="url(#fig)"
        opacity={0.75}
      />
    </Svg>
  );
}

export default function LandingScreen({ navigation }: Props) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleGetStarted = () => {
    haptics.light();
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.heroContainer}>
        <HeroIllustration />
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Know Your Body.</Text>
          <Text style={styles.heroSubtitle}>
            Early detection saves lives. BreastCare AI gives you the knowledge and tools to stay ahead.
          </Text>
        </View>
      </View>

      <Animated.View style={[styles.bottomSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll} contentContainerStyle={styles.pillsContent}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featurePill}>
              <Feather name={f.icon} size={20} color={Colors.primary} />
              <Text style={styles.pillTitle}>{f.title}</Text>
              <Text style={styles.pillDesc}>{f.desc}</Text>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.primaryButton} onPress={handleGetStarted} activeOpacity={0.85}>
          <Text style={styles.primaryButtonText}>Get Started →</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.7} style={{ marginTop: 12 }}>
          <Text style={styles.secondaryButton}>Learn More</Text>
        </TouchableOpacity>

        <Text style={styles.finePrint}>Your data stays private. No data is sold.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  heroContainer: { flex: 1, position: 'relative', overflow: 'hidden' },
  heroCard: {
    position: 'absolute', bottom: 24, left: 20, right: 20,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: BorderRadius.lg, padding: Spacing.xl,
    ...Shadow.card,
  },
  heroTitle: {
    fontFamily: FontFamily.display, fontSize: 36,
    color: Colors.textPrimary, marginBottom: 8,
  },
  heroSubtitle: {
    fontFamily: FontFamily.body, fontSize: FontSize.sm,
    color: Colors.textSecondary, lineHeight: FontSize.sm * 1.8,
  },
  bottomSection: {
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xl,
    backgroundColor: Colors.background,
  },
  pillsScroll: { marginBottom: Spacing.xl },
  pillsContent: { gap: 12 },
  featurePill: {
    width: 155, backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.md, padding: Spacing.md, gap: 4,
  },
  pillTitle: {
    fontFamily: FontFamily.bodySemiBold, fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  pillDesc: {
    fontFamily: FontFamily.body, fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  primaryButton: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.lg,
    height: 56, alignItems: 'center', justifyContent: 'center',
    ...Shadow.button,
  },
  primaryButtonText: {
    fontFamily: FontFamily.display, fontSize: FontSize.lg,
    color: Colors.white,
  },
  secondaryButton: {
    textAlign: 'center', fontFamily: FontFamily.body,
    fontSize: FontSize.base, color: Colors.secondary,
    textDecorationLine: 'underline',
  },
  finePrint: {
    textAlign: 'center', fontFamily: FontFamily.body,
    fontSize: FontSize.xs, color: Colors.textHint, marginTop: 16,
  },
});
