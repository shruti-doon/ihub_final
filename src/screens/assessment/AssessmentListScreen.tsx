import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, LayoutAnimation
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AssessmentStackParamList, AssessmentRecord } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAssessmentStore } from '../../store/assessmentStore';

type Props = { navigation: StackNavigationProp<AssessmentStackParamList, 'AssessmentList'> };

export default function AssessmentListScreen({ navigation }: Props) {
  const { records } = useAssessmentStore();
  const [filter, setFilter] = useState<'ALL' | 'LOW' | 'MEDIUM' | 'HIGH'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredRecords = records.filter(r => filter === 'ALL' || r.riskLevel === filter);

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const renderCard = ({ item }: { item: AssessmentRecord }) => {
    const isExpanded = expandedId === item.id;
    const isLow = item.riskLevel === 'LOW';
    const isMed = item.riskLevel === 'MEDIUM';

    const headerColor = isLow ? Colors.success : isMed ? Colors.warning : Colors.danger;
    const headerIcon = isLow ? 'check-circle' : isMed ? 'alert-triangle' : 'x-circle';

    return (
      <TouchableOpacity 
        style={styles.card} 
        activeOpacity={0.9} 
        onPress={() => toggleExpand(item.id)}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.dateText}>
            {new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </Text>
          <TouchableOpacity style={styles.shareBtn}>
            <Feather name="share" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.riskRow}>
          <View style={[styles.badge, { backgroundColor: headerColor }]}>
            <Feather name={headerIcon} size={12} color={Colors.white} style={{ marginRight: 4 }} />
            <Text style={styles.badgeText}>{item.riskLevel} RISK</Text>
          </View>
          <View style={styles.scoreBarContainer}>
            <View style={[styles.scoreBarFill, { width: `${Math.min(100, (item.totalScore/30)*100)}%`, backgroundColor: headerColor }]} />
          </View>
          <Text style={styles.scoreText}>{item.totalScore} pts</Text>
        </View>

        <Text style={styles.summaryText}>{item.recommendation}</Text>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.divider} />
            <Text style={styles.expandedTitle}>Report Summary:</Text>
            {item.answers.slice(0, 3).map((ans, i) => (
              <View key={i} style={styles.qaRow}>
                <Text style={styles.qText}>• {ans.questionText}</Text>
                <Text style={styles.aText}>{Array.isArray(ans.answer) ? ans.answer.join(', ') : ans.answer}</Text>
              </View>
            ))}
            {item.answers.length > 3 && (
              <Text style={styles.moreText}>+ {item.answers.length - 3} more answers</Text>
            )}
            
            <TouchableOpacity 
              style={styles.viewFullBtn}
              onPress={() => navigation.navigate('Result', { assessmentId: item.id })}
            >
              <Text style={styles.viewFullText}>View Full Report</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.expandIndicator}>
          <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color={Colors.textHint} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Your Assessments</Text>
        <Text style={styles.subtitle}>Track your risk profile over time</Text>
      </View>

      <TouchableOpacity 
        style={styles.startBtn}
        onPress={() => navigation.navigate('Questionnaire')}
      >
        <Text style={styles.startBtnText}>Start New Assessment</Text>
        <Feather name="arrow-right" size={20} color={Colors.white} />
      </TouchableOpacity>

      <View style={styles.filterScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContent}>
          {['ALL', 'LOW', 'MEDIUM', 'HIGH'].map(f => (
            <TouchableOpacity 
              key={f}
              style={[styles.filterPill, filter === f && styles.filterPillActive]}
              onPress={() => setFilter(f as any)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === 'ALL' ? 'All' : `${f} Risk`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredRecords}
        keyExtractor={item => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="clipboard-text-search-outline" size={64} color={Colors.primaryLight} />
            <Text style={styles.emptyTitle}>No assessments yet</Text>
            <Text style={styles.emptySubtitle}>Take your first one to understand your personal risk profile.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.xl, paddingBottom: 20 },
  backButton: { marginBottom: 16, marginLeft: -8 },
  title: { fontFamily: FontFamily.display, fontSize: 26, color: Colors.textPrimary, marginBottom: 4 },
  subtitle: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: FontSize.sm },
  startBtn: {
    marginHorizontal: Spacing.xl, backgroundColor: Colors.primary,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, borderRadius: BorderRadius.lg, gap: 8, ...Shadow.button,
    marginBottom: 20,
  },
  startBtnText: { fontFamily: FontFamily.displayMedium, color: Colors.white, fontSize: 16 },
  filterScroll: { marginBottom: 16 },
  filterContent: { paddingHorizontal: Spacing.xl, gap: 12 },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.accent,
  },
  filterPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontFamily: FontFamily.bodyMedium, color: Colors.textSecondary, fontSize: 13 },
  filterTextActive: { color: Colors.white },
  listContent: { paddingHorizontal: Spacing.xl, paddingBottom: 40, gap: 16 },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    padding: Spacing.lg, ...Shadow.card,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  dateText: { fontFamily: FontFamily.bodyMedium, color: Colors.textSecondary, fontSize: 13 },
  shareBtn: { padding: 4 },
  riskRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontFamily: FontFamily.bodyBold, color: Colors.white, fontSize: 10, letterSpacing: 0.5 },
  scoreBarContainer: { flex: 1, height: 6, backgroundColor: Colors.surfaceAlt, borderRadius: 3, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  scoreText: { fontFamily: FontFamily.bodyBold, color: Colors.textPrimary, fontSize: 13 },
  summaryText: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 12, lineHeight: 18 },
  expandIndicator: { alignItems: 'center', marginTop: 12 },
  expandedContent: { marginTop: 16 },
  divider: { height: 1, backgroundColor: Colors.surfaceAlt, marginBottom: 16 },
  expandedTitle: { fontFamily: FontFamily.bodySemiBold, color: Colors.textPrimary, fontSize: 13, marginBottom: 8 },
  qaRow: { marginBottom: 8 },
  qText: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 12 },
  aText: { fontFamily: FontFamily.bodyMedium, color: Colors.textPrimary, fontSize: 12, marginLeft: 12, marginTop: 2 },
  moreText: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 11, fontStyle: 'italic', marginTop: 4 },
  viewFullBtn: { marginTop: 16, backgroundColor: Colors.surfaceAlt, padding: 12, borderRadius: 8, alignItems: 'center' },
  viewFullText: { fontFamily: FontFamily.bodyMedium, color: Colors.primary, fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 40 },
  emptyTitle: { fontFamily: FontFamily.displayMedium, color: Colors.textPrimary, fontSize: 18, marginTop: 16, marginBottom: 8 },
  emptySubtitle: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
