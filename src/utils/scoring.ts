import { AnswerRecord, RiskLevel } from '../types';
import { QUESTIONS } from '../constants/questions';

interface ScoreResult {
  score: number;
  riskLevel: RiskLevel;
  recommendation: string;
  factors: { label: string; weight: number }[];
}

function getAgeWeight(age: number): number {
  if (age < 35) return 0;
  if (age < 45) return 1;
  if (age < 55) return 2;
  return 3;
}

export function calculateRiskScore(answers: AnswerRecord[]): ScoreResult {
  let totalScore = 0;
  const factors: { label: string; weight: number }[] = [];

  for (const answer of answers) {
    const question = QUESTIONS.find(q => q.id === answer.questionId);
    if (!question) continue;

    let weight = 0;

    if (question.type === 'slider' && question.id === 'q1') {
      // Age scoring
      weight = getAgeWeight(Number(answer.answer));
    } else if (question.options) {
      // Find matching option(s)
      const selectedValues = Array.isArray(answer.answer)
        ? answer.answer
        : [String(answer.answer)];
      for (const val of selectedValues) {
        const opt = question.options.find(o => o.value === val);
        if (opt) weight += opt.weight;
      }
    }

    if (weight > 0) {
      factors.push({ label: question.text.slice(0, 50) + '...', weight });
    }

    totalScore += weight;
  }

  let riskLevel: RiskLevel;
  let recommendation: string;

  if (totalScore <= 8) {
    riskLevel = 'LOW';
    recommendation =
      'Your risk appears low. Continue monthly self-examinations and schedule annual mammograms starting at age 40. Maintain a healthy lifestyle.';
  } else if (totalScore <= 18) {
    riskLevel = 'MEDIUM';
    recommendation =
      'You have some risk factors. Consider consulting a healthcare professional within 3–6 months. Continue monthly self-exams and discuss enhanced screening options with your doctor.';
  } else {
    riskLevel = 'HIGH';
    recommendation =
      'Your responses indicate elevated risk factors. Please consult a healthcare provider as soon as possible for a comprehensive evaluation and personalized screening plan.';
  }

  return { score: totalScore, riskLevel, recommendation, factors };
}
