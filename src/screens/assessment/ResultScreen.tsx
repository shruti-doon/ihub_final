import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { AssessmentStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { useAssessmentStore } from '../../store/assessmentStore';
import Svg, { Path, Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');

type Props = { 
  navigation: StackNavigationProp<AssessmentStackParamList, 'Result'>;
  route: RouteProp<AssessmentStackParamList, 'Result'>;
};

// SVG Gauge Component
const AnimatedPath = Animated.createAnimatedComponent(Path);
function RiskGauge({ scorePercentage, riskLevel }: { scorePercentage: number, riskLevel: string }) {
  const animatedVal = useRef(new Animated.Value(0)).current;
  const radius = 100;
  const strokeWidth = 14;
  const circumference = Math.PI * radius; // Half circle

  useEffect(() => {
    Animated.spring(animatedVal, {
      toValue: scorePercentage,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [scorePercentage]);

  const dashOffset = animatedVal.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0]
  });

  const getColor = () => {
    if (riskLevel === 'LOW') return Colors.success;
    if (riskLevel === 'MEDIUM') return Colors.warning;
    return Colors.danger;
  };

  return (
    <View style={styles.gaugeContainer}>
      <Svg width={300} height={160} viewBox="0 0 300 160">
        {/* Background Arc */}
        <Path 
          d={`M 50 150 A ${radius} ${radius} 0 0 1 250 150`}
          stroke={Colors.surfaceAlt} strokeWidth={strokeWidth} strokeLinecap="round" fill="none"
        />
        {/* Foreground Animated Arc */}
        <AnimatedPath
          d={`M 50 150 A ${radius} ${radius} 0 0 1 250 150`}
          stroke={getColor()} strokeWidth={strokeWidth} strokeLinecap="round" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </Svg>
      <View style={styles.gaugeOverlay}>
        <Text style={[styles.gaugeLabel, { color: getColor() }]}>{riskLevel} RISK</Text>
      </View>
    </View>
  );
}

export default function ResultScreen({ navigation, route }: Props) {
  const { records } = useAssessmentStore();
  const currentRecord = records.find(r => r.id === route.params.assessmentId);

  // If not found, pop back
  useEffect(() => {
    if (!currentRecord) navigation.goBack();
  }, [currentRecord]);

  if (!currentRecord) return null;

  const scorePercentage = Math.min(100, Math.max(0, (currentRecord.totalScore / 30) * 100));

  const getHeaderIcon = () => {
    if (currentRecord.riskLevel === 'LOW') return 'check-circle';
    if (currentRecord.riskLevel === 'MEDIUM') return 'alert-triangle';
    return 'alert-octagon';
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.navigate('AssessmentList')}>
          <Feather name="x" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Assessment Result</Text>
        <TouchableOpacity style={styles.shareBtn}>
          <Feather name="share" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <RiskGauge scorePercentage={scorePercentage} riskLevel={currentRecord.riskLevel} />
        
        <View style={styles.scorePill}>
          <Text style={styles.scorePillText}>Total Score: {currentRecord.totalScore} points</Text>
        </View>

        <View style={styles.explCard}>
          <View style={styles.explHeader}>
            <Feather name={getHeaderIcon()} size={24} color={Colors.primaryDark} />
            <Text style={styles.explTitle}>What This Means</Text>
          </View>
          <Text style={styles.explText}>{currentRecord.recommendation}</Text>
          <Text style={styles.disclaimer}>* This is an automated assessment, not a medical diagnosis.</Text>
        </View>

        {currentRecord.riskLevel === 'HIGH' && (
          <TouchableOpacity style={styles.urgentBtn}>
            <Feather name="phone-call" size={20} color={Colors.white} />
            <Text style={styles.urgentBtnText}>Find a Healthcare Provider</Text>
          </TouchableOpacity>
        )}

        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Home')}>
            <View style={styles.actionIconBox}><Feather name="home" size={20} color={Colors.primary} /></View>
            <Text style={styles.actionText}>Go Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => {
            navigation.navigate('AssessmentList');
            setTimeout(() => navigation.navigate('Questionnaire'), 300);
          }}>
            <View style={styles.actionIconBox}><Feather name="rotate-ccw" size={20} color={Colors.secondary} /></View>
            <Text style={styles.actionText}>Retake Test</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.xl, paddingBottom: 16 },
  closeBtn: { padding: 8, marginLeft: -8 },
  shareBtn: { padding: 8, marginRight: -8 },
  headerTitle: { fontFamily: FontFamily.displayMedium, fontSize: 18, color: Colors.textPrimary },
  
  content: { paddingHorizontal: Spacing.xl, paddingBottom: 60 },
  gaugeContainer: { alignItems: 'center', marginTop: 20 },
  gaugeOverlay: { position: 'absolute', bottom: 20, alignItems: 'center' },
  gaugeLabel: { fontFamily: FontFamily.display, fontSize: 32 },
  
  scorePill: { alignSelf: 'center', backgroundColor: Colors.surfaceAlt, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginTop: -10, marginBottom: 30 },
  scorePillText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.textSecondary },
  
  explCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.xl, ...Shadow.card, marginBottom: 20 },
  explHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  explTitle: { fontFamily: FontFamily.displayMedium, fontSize: 20, color: Colors.textPrimary },
  explText: { fontFamily: FontFamily.body, fontSize: 15, lineHeight: 22, color: Colors.textSecondary, marginBottom: 16 },
  disclaimer: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textHint, fontStyle: 'italic' },
  
  urgentBtn: { backgroundColor: Colors.danger, flexDirection: 'row', height: 56, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 20, ...Shadow.button },
  urgentBtnText: { fontFamily: FontFamily.displayMedium, fontSize: 16, color: Colors.white },
  
  actionsGrid: { flexDirection: 'row', gap: 16, marginTop: 10 },
  actionCard: { flex: 1, backgroundColor: Colors.surfaceAlt, padding: 16, borderRadius: BorderRadius.md, alignItems: 'center', gap: 12 },
  actionIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', ...Shadow.card, shadowOpacity: 0.05 },
  actionText: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textPrimary },
});
