import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AssessmentStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { QUESTIONS, QUESTION_CATEGORIES, TOTAL_QUESTIONS } from '../../constants/questions';
import { useAssessmentStore } from '../../store/assessmentStore';
import { calculateRiskScore } from '../../utils/scoring';
import { haptics } from '../../utils/haptics';
import Slider from '@react-native-community/slider';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const { width } = Dimensions.get('window');

type Props = { navigation: StackNavigationProp<AssessmentStackParamList, 'Questionnaire'> };

export default function QuestionnaireScreen({ navigation }: Props) {
  const { 
    currentAnswers, activeQuestionIndex, setAnswer, 
    nextQuestion, prevQuestion, submitAssessment, resetCurrent 
  } = useAssessmentStore();
  
  const question = QUESTIONS[activeQuestionIndex];
  const currentAnswer = currentAnswers[question.id]?.answer;
  
  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Needed for slider local state for smooth UI
  const [sliderVal, setSliderVal] = useState(
    currentAnswer ? Number(currentAnswer) : (question.sliderMin || 18)
  );

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: (activeQuestionIndex + 1) / TOTAL_QUESTIONS,
      useNativeDriver: false,
    }).start();

    // Slide in
    slideAnim.setValue(width * 0.5);
    Animated.spring(slideAnim, {
      toValue: 0,
      friction: 8,
      tension: 50,
      useNativeDriver: true,
    }).start();

    // Reset local slider state if category changed
    if (question.type === 'slider') {
      setSliderVal(currentAnswer ? Number(currentAnswer) : (question.sliderMin || 18));
    }
  }, [activeQuestionIndex]);

  const handleNext = async () => {
    haptics.light();
    
    // Save slider answer if it's a slider and hasn't been explicitly set yet
    if (question.type === 'slider' && !currentAnswer) {
      handleAnswer(sliderVal);
    }
    
    if (activeQuestionIndex < TOTAL_QUESTIONS - 1) {
      // Slide out left, then trigger next
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        nextQuestion();
      });
    } else {
      // Submit
      const allAnswers = Object.values(useAssessmentStore.getState().currentAnswers);
      const { score, riskLevel, recommendation } = calculateRiskScore(allAnswers);
      
      const newRecord = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        answers: allAnswers,
        totalScore: score,
        riskLevel,
        recommendation
      };
      
      await submitAssessment(newRecord);
      resetCurrent();
      navigation.replace('Result', { assessmentId: newRecord.id });
    }
  };

  const handleBack = () => {
    if (activeQuestionIndex > 0) {
      haptics.light();
      Animated.timing(slideAnim, {
        toValue: width,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        prevQuestion();
      });
    } else {
      navigation.goBack();
    }
  };

  const handleAnswer = (val: string | number) => {
    haptics.light();
    setAnswer(question.id, {
      questionId: question.id,
      questionText: question.text,
      answer: val,
      category: question.category,
      weight: 0 // handled in scoring
    });
    
    // Auto-advance for single and yesno
    if (question.type !== 'multi' && question.type !== 'slider') {
      setTimeout(handleNext, 300);
    }
  };

  const toggleMultiAnswer = (val: string) => {
    haptics.light();
    let current = (currentAnswer as string[]) || [];
    if (current.includes(val)) {
      current = current.filter(v => v !== val);
    } else {
      current = [...current, val];
    }
    setAnswer(question.id, {
      questionId: question.id,
      questionText: question.text,
      answer: current,
      category: question.category,
      weight: 0
    });
  };

  const canProceed = !question.required || currentAnswer !== undefined;

  return (
    <View style={styles.container}>
      {/* Header & Progress */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <Feather name="x" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.stepText}>Question {activeQuestionIndex + 1} of {TOTAL_QUESTIONS}</Text>
        </View>
        <Text style={styles.catLabel}>{QUESTION_CATEGORIES[question.category].label}</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { 
            width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) 
          }]} />
        </View>
      </View>

      {/* Main Content */}
      <Animated.ScrollView 
        style={[styles.content, { transform: [{ translateX: slideAnim }] }]}
        contentContainerStyle={styles.contentScroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.questionText}>{question.text}</Text>
        {question.helperText && <Text style={styles.helperText}>{question.helperText}</Text>}

        <View style={styles.optionsContainer}>
          {question.type === 'slider' && (
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderValue}>{sliderVal}</Text>
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={question.sliderMin || 0}
                maximumValue={question.sliderMax || 100}
                step={1}
                value={sliderVal}
                onValueChange={setSliderVal}
                onSlidingComplete={handleAnswer}
                minimumTrackTintColor={Colors.primary}
                maximumTrackTintColor={Colors.surfaceAlt}
                thumbTintColor={Colors.primary}
              />
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderLabelMin}>{question.sliderMin}</Text>
                <Text style={styles.sliderLabelMax}>{question.sliderMax}</Text>
              </View>
            </View>
          )}

          {question.type === 'yesno' && (
            <View style={styles.yesnoContainer}>
              {question.options?.map(opt => {
                const isSelected = currentAnswer === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.yesnoCard, isSelected && styles.yesnoCardActive]}
                    onPress={() => handleAnswer(opt.value)}
                    activeOpacity={0.8}
                  >
                    <Feather name={opt.value === 'yes' ? 'check' : 'x'} size={32} color={isSelected ? Colors.primary : Colors.textSecondary} />
                    <Text style={[styles.yesnoText, isSelected && styles.yesnoTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {(question.type === 'single' || question.type === 'multi') && (
            <View style={styles.listContainer}>
              {question.type === 'multi' && <Text style={styles.multiHint}>Select all that apply</Text>}
              {question.options?.map(opt => {
                const isSelected = question.type === 'multi' 
                  ? ((currentAnswer as string[]) || []).includes(opt.value)
                  : currentAnswer === opt.value;
                  
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.optionCard, isSelected && styles.optionCardActive]}
                    onPress={() => question.type === 'multi' ? toggleMultiAnswer(opt.value) : handleAnswer(opt.value)}
                    activeOpacity={0.9}
                  >
                    <View style={[
                      question.type === 'multi' ? styles.checkbox : styles.radio,
                      isSelected && (question.type === 'multi' ? styles.checkboxActive : styles.radioActive)
                    ]}>
                      {isSelected && question.type === 'multi' && <Feather name="check" size={12} color={Colors.white} />}
                    </View>
                    <Text style={[styles.optionText, isSelected && styles.optionTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {(!question.required) ? (
          <TouchableOpacity style={styles.skipBtn} onPress={handleNext}>
            <Text style={styles.skipText}>Skip Question</Text>
          </TouchableOpacity>
        ) : <View />}
        
        <TouchableOpacity 
          style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canProceed}
        >
          <Text style={styles.nextText}>
            {activeQuestionIndex === TOTAL_QUESTIONS - 1 ? 'Finish' : 'Next'}
          </Text>
          <Feather name="arrow-right" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.xl, paddingBottom: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { padding: 8, marginLeft: -8 },
  stepText: { fontFamily: FontFamily.bodyMedium, color: Colors.textSecondary, fontSize: FontSize.xs },
  catLabel: { fontFamily: FontFamily.bodyBold, color: Colors.primary, fontSize: 10, letterSpacing: 1, marginTop: 8, textTransform: 'uppercase' },
  progressTrack: { height: 4, backgroundColor: Colors.surfaceAlt, borderRadius: 2, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  
  content: { flex: 1 },
  contentScroll: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xl, paddingBottom: 100 },
  questionText: { fontFamily: FontFamily.display, color: Colors.textPrimary, fontSize: 24, lineHeight: 32, marginBottom: Spacing.md, textAlign: 'center' },
  helperText: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: FontSize.sm, textAlign: 'center', marginBottom: Spacing.xl },
  optionsContainer: { marginTop: Spacing.lg },
  
  sliderContainer: { alignItems: 'center', paddingVertical: 20 },
  sliderValue: { fontFamily: FontFamily.displayMedium, fontSize: 48, color: Colors.primary, marginBottom: 20 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 8 },
  sliderLabelMin: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 12 },
  sliderLabelMax: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 12 },
  
  yesnoContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  yesnoCard: { flex: 1, height: 120, backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.lg, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center', gap: 12 },
  yesnoCardActive: { backgroundColor: '#FDF1F4', borderColor: Colors.primary },
  yesnoText: { fontFamily: FontFamily.bodySemiBold, color: Colors.textSecondary, fontSize: FontSize.lg },
  yesnoTextActive: { color: Colors.primary },
  
  listContainer: { gap: 12 },
  multiHint: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textHint, textAlign: 'center', marginBottom: 8 },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt, padding: 16, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: 'transparent' },
  optionCardActive: { backgroundColor: '#FDF1F4', borderColor: Colors.primary },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.textHint, marginRight: 16, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: Colors.primary, borderWidth: 6 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: Colors.textHint, marginRight: 16, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionText: { flex: 1, fontFamily: FontFamily.bodyMedium, color: Colors.textPrimary, fontSize: 15 },
  optionTextActive: { color: Colors.primaryDark },
  
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingBottom: 40, paddingTop: 16, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.surfaceAlt },
  skipBtn: { padding: 8 },
  skipText: { fontFamily: FontFamily.body, color: Colors.textHint, fontSize: 14 },
  nextBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 28, gap: 8, ...Shadow.button, marginLeft: 'auto' },
  nextBtnDisabled: { backgroundColor: Colors.primaryLight, shadowOpacity: 0 },
  nextText: { fontFamily: FontFamily.displayMedium, color: Colors.white, fontSize: 16 },
});
