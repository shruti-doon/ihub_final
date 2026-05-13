import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, TextInput
} from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { useSelfExamStore } from '../../store/selfExamStore';
import { haptics } from '../../utils/haptics';

const STEPS = [
  { title: 'Visual Inspection (Mirror)', desc: 'With shoulders straight and arms on hips, look for changes in shape, size, or symmetry.' },
  { title: 'Arms Raised', desc: 'Raise your arms above your head and look for the same changes.' },
  { title: 'Check for Discharge', desc: 'Look for any fluid coming out of one or both nipples.' },
  { title: 'Lying Down Palpation', desc: 'Lie down, use right hand for left breast. Use firm smooth touch with circular motion.' },
  { title: 'Standing Palpation', desc: 'Feel your breast while standing or sitting (easier in shower).' }
];

export default function SelfExamScreen() {
  const [tab, setTab] = useState<'HOW' | 'WHAT'>('HOW');
  const { 
    activeSteps, toggleStep, findings, setFindings, 
    hasUnusualFindings, setHasUnusual, selectedSymptoms, toggleSymptom, saveExam 
  } = useSelfExamStore();

  const allDone = activeSteps.size === STEPS.length;

  const handleToggle = (idx: number) => {
    haptics.light();
    toggleStep(idx);
  };

  const handleSave = async () => {
    haptics.success();
    await saveExam();
    alert('Examination saved successfully!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Self Examination</Text>
        <Text style={styles.subtitle}>Guided monthly health check</Text>
        
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, tab === 'HOW' && styles.tabActive]}
            onPress={() => setTab('HOW')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, tab === 'HOW' && styles.tabTextActive]}>How to Examine</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, tab === 'WHAT' && styles.tabActive]}
            onPress={() => setTab('WHAT')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, tab === 'WHAT' && styles.tabTextActive]}>What to Look For</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'HOW' ? (
          <View>
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>{activeSteps.size} of {STEPS.length} steps completed</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${(activeSteps.size / STEPS.length) * 100}%` }]} />
              </View>
            </View>

            {STEPS.map((step, idx) => {
              const isDone = activeSteps.has(idx);
              return (
                <TouchableOpacity 
                  key={idx} style={[styles.stepCard, isDone && styles.stepCardDone]}
                  onPress={() => handleToggle(idx)} activeOpacity={0.8}
                >
                  <View style={styles.stepHeader}>
                    <View style={styles.stepNumBox}><Text style={styles.stepNum}>{idx + 1}</Text></View>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <View style={[styles.checkbox, isDone && styles.checkboxActive]}>
                      {isDone && <Feather name="check" size={14} color={Colors.white} />}
                    </View>
                  </View>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                </TouchableOpacity>
              );
            })}

            {allDone && (
              <View style={styles.findingsForm}>
                <Text style={styles.formTitle}>Record Findings</Text>
                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Did you notice anything unusual?</Text>
                  <Switch 
                    value={hasUnusualFindings} 
                    onValueChange={setHasUnusual}
                    trackColor={{ true: Colors.warning, false: Colors.surfaceAlt }}
                    thumbColor={Colors.white}
                  />
                </View>
                {hasUnusualFindings && (
                  <View style={styles.symptomsList}>
                    {['Lump', 'Discharge', 'Skin Change', 'Pain'].map(symp => {
                      const sel = selectedSymptoms.has(symp);
                      return (
                        <TouchableOpacity key={symp} style={[styles.sympChip, sel && styles.sympChipActive]} onPress={() => toggleSymptom(symp)}>
                          <Text style={[styles.sympChipText, sel && styles.sympChipTextActive]}>{symp}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
                <TextInput
                  style={styles.inputArea}
                  placeholder="Notes (optional)"
                  multiline
                  value={findings}
                  onChangeText={setFindings}
                />
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveBtnText}>Save Examination</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.eduGrid}>
            {[
              { icon: 'circle', t: 'Lumps or Thickening' },
              { icon: 'layers', t: 'Skin Dimpling' },
              { icon: 'droplet', t: 'Nipple Discharge' },
              { icon: 'eye', t: 'Nipple Inversion' },
              { icon: 'thermometer', t: 'Redness or Heat' },
              { icon: 'activity', t: 'Swelling or Pain' }
            ].map(ed => (
               <View key={ed.t} style={styles.eduCard}>
                 <View style={styles.eduIconBox}>
                   <Feather name={ed.icon as any} size={24} color={Colors.primary} />
                 </View>
                 <Text style={styles.eduTitle}>{ed.t}</Text>
                 <Text style={styles.eduLink}>Learn More →</Text>
               </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.xl, backgroundColor: Colors.surface, ...Shadow.card, zIndex: 10, paddingBottom: 16 },
  title: { fontFamily: FontFamily.display, fontSize: 26, color: Colors.textPrimary },
  subtitle: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: FontSize.sm, marginBottom: 20 },
  tabContainer: { flexDirection: 'row', backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, pdding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: BorderRadius.md-2 },
  tabActive: { backgroundColor: Colors.surface, ...Shadow.card, shadowOpacity: 0.1 },
  tabText: { fontFamily: FontFamily.bodyMedium, color: Colors.textSecondary, fontSize: 13 },
  tabTextActive: { color: Colors.primaryDark, fontFamily: FontFamily.bodySemiBold },
  content: { padding: Spacing.xl, paddingBottom: 100 },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  progressText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.primary },
  progressBar: { flex: 1, marginLeft: 16, height: 6, backgroundColor: Colors.surfaceAlt, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary },
  stepCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.surfaceAlt, ...Shadow.card, shadowOpacity: 0.04 },
  stepCardDone: { backgroundColor: '#FDF1F4', borderColor: Colors.primaryLight },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  stepNumBox: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  stepNum: { fontFamily: FontFamily.bodyBold, fontSize: 12, color: Colors.primaryDark },
  stepTitle: { flex: 1, fontFamily: FontFamily.bodySemiBold, color: Colors.textPrimary, fontSize: 15 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: Colors.textHint, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stepDesc: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 13, lineHeight: 20, paddingLeft: 36 },
  findingsForm: { marginTop: 24, backgroundColor: Colors.surface, padding: 20, borderRadius: BorderRadius.md, ...Shadow.card },
  formTitle: { fontFamily: FontFamily.displayMedium, fontSize: 18, color: Colors.textPrimary, marginBottom: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  switchLabel: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textPrimary },
  symptomsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  sympChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.accent },
  sympChipActive: { backgroundColor: Colors.warning, borderColor: Colors.warning },
  sympChipText: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textSecondary },
  sympChipTextActive: { color: Colors.white, fontFamily: FontFamily.bodyMedium },
  inputArea: { backgroundColor: Colors.surfaceAlt, borderRadius: 8, padding: 12, minHeight: 80, textAlignVertical: 'top', fontFamily: FontFamily.body, fontSize: 14, marginBottom: 20 },
  saveBtn: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: BorderRadius.md, alignItems: 'center' },
  saveBtnText: { fontFamily: FontFamily.displayMedium, color: Colors.white, fontSize: 16 },
  eduGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  eduCard: { width: '47%', backgroundColor: Colors.surface, padding: 16, borderRadius: BorderRadius.md, ...Shadow.card, alignItems: 'center' },
  eduIconBox: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primaryLight+'20', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  eduTitle: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: Colors.textPrimary, textAlign: 'center', marginBottom: 8, minHeight: 36 },
  eduLink: { fontFamily: FontFamily.bodyMedium, fontSize: 12, color: Colors.secondary }
});
