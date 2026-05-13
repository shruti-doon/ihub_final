import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { MainTabParamList, AssessmentStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useAssessmentStore } from '../../store/assessmentStore';
import Svg, { LinearGradient, Defs, Stop, Rect } from 'react-native-svg';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  StackNavigationProp<AssessmentStackParamList>
>;

type Props = { navigation: NavigationProp };

export default function HomeScreen({ navigation }: Props) {
  const { user, logout } = useAuthStore();
  const { records, loadRecords } = useAssessmentStore();

  useEffect(() => {
    loadRecords();
  }, []);

  const latestAssessment = records[0];

  return (
    <ScrollView style={styles.container} bounces={false}>
      <View style={styles.header}>
        <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={Colors.primaryDark} stopOpacity="1" />
              <Stop offset="1" stopColor={Colors.primary} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#grad)" />
        </Svg>
        
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.name}>{user?.name?.split(' ')[0] || 'Guest'} 👋</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton}>
              <Feather name="bell" size={24} color={Colors.white} />
            </View>
            <TouchableOpacity onPress={logout} style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.[0] || 'G'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipLabel}>TIP OF THE DAY</Text>
          <Text style={styles.tipText}>
            Drinking plenty of water and maintaining a balanced diet helps lower overall health risks.
          </Text>
          <TouchableOpacity>
            <Text style={styles.tipLink}>Learn More →</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.grid}>
          <TouchableOpacity 
            style={[styles.featureCard]} 
            onPress={() => navigation.navigate('Assessment')}
            activeOpacity={0.8}
          >
            <View style={[styles.iconBox, { backgroundColor: Colors.primaryLight + '20' }]}>
              <Feather name="activity" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.cardTitle}>Risk Assessment</Text>
            <Text style={styles.cardDesc}>Answer a few questions to know your risk level</Text>
            {latestAssessment && (
              <View style={[
                styles.badge, 
                { backgroundColor: latestAssessment.riskLevel === 'LOW' ? Colors.lowRisk : 
                                  latestAssessment.riskLevel === 'MEDIUM' ? Colors.mediumRisk : Colors.highRisk }
              ]}>
                <Text style={styles.badgeText}>{latestAssessment.riskLevel} RISK</Text>
              </View>
            )}
            <Feather name="arrow-right" size={20} color={Colors.textHint} style={styles.cardArrow} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.featureCard]} 
            onPress={() => navigation.navigate('SelfExam')}
            activeOpacity={0.8}
          >
            <View style={[styles.iconBox, { backgroundColor: Colors.secondary + '20' }]}>
              <Feather name="search" size={24} color={Colors.secondary} />
            </View>
            <Text style={styles.cardTitle}>Self Examination</Text>
            <Text style={styles.cardDesc}>Step-by-step guided breast self-exam</Text>
            <Feather name="arrow-right" size={20} color={Colors.textHint} style={styles.cardArrow} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.featureCard]} 
            onPress={() => navigation.navigate('Chat')}
            activeOpacity={0.8}
          >
            <View style={[styles.iconBox, { backgroundColor: Colors.accent + '30' }]}>
              <Feather name="message-circle" size={24} color="#D4874A" />
            </View>
            <Text style={styles.cardTitle}>AI Assistant</Text>
            <Text style={styles.cardDesc}>Ask any question about breast health</Text>
            <View style={styles.unreadDot} />
            <Feather name="arrow-right" size={20} color={Colors.textHint} style={styles.cardArrow} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.featureCard]} activeOpacity={0.9}>
            <View style={[styles.iconBox, { backgroundColor: Colors.success + '20' }]}>
              <Feather name="calendar" size={24} color={Colors.success} />
            </View>
            <Text style={styles.cardTitle}>Reminders</Text>
            <Text style={styles.cardDesc}>Set monthly self-exam reminders</Text>
            <View style={styles.overlayBlur}>
              <Text style={styles.comingSoon}>Coming Soon</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
             <Text style={styles.sectionTitle}>Recent Activity</Text>
             <TouchableOpacity onPress={() => navigation.navigate('Assessment')}>
               <Text style={styles.viewAll}>View All →</Text>
             </TouchableOpacity>
          </View>
          
          {records.slice(0, 3).map((r, i) => (
            <View key={r.id || i} style={styles.recentRow}>
              <View>
                <Text style={styles.recentDate}>{new Date(r.timestamp).toLocaleDateString()}</Text>
                <Text style={styles.recentScore}>Score: {r.totalScore}/70+</Text>
              </View>
              <View style={[
                  styles.badge, 
                  { backgroundColor: r.riskLevel === 'LOW' ? Colors.lowRisk : 
                                    r.riskLevel === 'MEDIUM' ? Colors.mediumRisk : Colors.highRisk }
                ]}>
                  <Text style={styles.badgeText}>{r.riskLevel}</Text>
              </View>
              <Feather name="chevron-right" size={20} color={Colors.textHint} />
            </View>
          ))}
          {records.length === 0 && (
            <View style={styles.emptyRecent}>
              <Text style={styles.emptyText}>No activity yet. Take your first assessment!</Text>
            </View>
          )}
        </View>
        
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Feather name="heart" size={24} color={Colors.primary} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.bannerTitle}>Breast Cancer Awareness</Text>
              <Text style={styles.bannerDesc}>Stay informed and proactive about your health.</Text>
            </View>
            <TouchableOpacity style={styles.bannerBtn}>
              <Text style={styles.bannerBtnText}>Read</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 60, paddingHorizontal: Spacing.xl,
    paddingBottom: 60, borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    overflow: 'visible', zIndex: 10,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontFamily: FontFamily.body, color: 'rgba(255,255,255,0.8)', fontSize: FontSize.sm },
  name: { fontFamily: FontFamily.displayMedium, color: Colors.white, fontSize: FontSize.xl },
  headerRight: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  iconButton: { padding: 4 },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: { fontFamily: FontFamily.displayMedium, color: Colors.primaryDark, fontSize: FontSize.md },
  tipCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    padding: Spacing.md, marginTop: Spacing.xl, position: 'absolute',
    bottom: -30, left: Spacing.xl, right: Spacing.xl, ...Shadow.card,
  },
  tipLabel: { fontFamily: FontFamily.bodyBold, color: Colors.primary, fontSize: 10, letterSpacing: 1, marginBottom: 4 },
  tipText: { fontFamily: FontFamily.bodyMedium, color: Colors.textPrimary, fontSize: 13, lineHeight: 18, marginBottom: 8 },
  tipLink: { fontFamily: FontFamily.bodyMedium, color: Colors.secondary, fontSize: 12 },
  content: { paddingTop: 50, paddingHorizontal: Spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  featureCard: {
    width: '47%', backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md,
    padding: Spacing.md, gap: 8, overflow: 'hidden',
  },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: FontFamily.bodySemiBold, color: Colors.textPrimary, fontSize: FontSize.sm },
  cardDesc: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 11, lineHeight: 14 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, alignSelf: 'flex-start' },
  badgeText: { fontFamily: FontFamily.bodyBold, color: Colors.white, fontSize: 9, letterSpacing: 0.5 },
  cardArrow: { position: 'absolute', bottom: 12, right: 12 },
  unreadDot: { position: 'absolute', top: 16, right: 16, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  overlayBlur: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(253, 248, 245, 0.7)',
    alignItems: 'center', justifyContent: 'center',
  },
  comingSoon: { fontFamily: FontFamily.bodySemiBold, color: Colors.textSecondary, fontSize: 12 },
  recentSection: { marginTop: Spacing['3xl'] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontFamily: FontFamily.bodySemiBold, color: Colors.textPrimary, fontSize: FontSize.md },
  viewAll: { fontFamily: FontFamily.bodyMedium, color: Colors.primary, fontSize: FontSize.xs },
  recentRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, padding: 16, borderRadius: BorderRadius.md,
    marginBottom: 8, ...Shadow.card, shadowOpacity: 0.04,
  },
  recentDate: { fontFamily: FontFamily.bodyMedium, color: Colors.textPrimary, fontSize: 13 },
  recentScore: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 11, marginTop: 2 },
  emptyRecent: { padding: 24, alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md },
  emptyText: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 13 },
  banner: { marginTop: Spacing['2xl'], backgroundColor: '#FDF1F4', borderRadius: BorderRadius.md, padding: 16 },
  bannerContent: { flexDirection: 'row', alignItems: 'center' },
  bannerTitle: { fontFamily: FontFamily.bodySemiBold, color: Colors.textPrimary, fontSize: 14 },
  bannerDesc: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  bannerBtn: { backgroundColor: Colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  bannerBtnText: { fontFamily: FontFamily.bodyMedium, color: Colors.white, fontSize: 12 },
});
