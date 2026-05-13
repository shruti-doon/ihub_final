import { Question } from '../types';

export const QUESTIONS: Question[] = [
  // ─── Category 1: Personal History ──────────────────────────────────────────
  {
    id: 'q1',
    category: 'personal',
    text: 'What is your age?',
    type: 'slider',
    sliderMin: 18,
    sliderMax: 90,
    required: true,
  },
  {
    id: 'q2',
    category: 'personal',
    text: 'Have you ever been diagnosed with breast cancer before?',
    type: 'yesno',
    options: [
      { label: 'Yes', value: 'yes', weight: 5 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q3',
    category: 'personal',
    text: 'Have you had a previous breast biopsy?',
    helperText: 'A biopsy involves removing a small tissue sample for testing.',
    type: 'single',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Not sure', value: 'not_sure', weight: 1 },
    ],
    required: true,
  },
  {
    id: 'q4',
    category: 'personal',
    text: 'How old were you when you had your first menstrual period?',
    type: 'single',
    options: [
      { label: 'Younger than 12', value: 'lt12', weight: 1 },
      { label: '12 – 14', value: '12_14', weight: 0 },
      { label: 'Older than 14', value: 'gt14', weight: 0 },
      { label: 'Not applicable', value: 'na', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q5',
    category: 'personal',
    text: 'Have you gone through menopause? If yes, at what age?',
    type: 'single',
    options: [
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Yes, before 50', value: 'yes_before_50', weight: 0 },
      { label: 'Yes, after 50', value: 'yes_after_50', weight: 1 },
    ],
    required: true,
  },

  // ─── Category 2: Family History ─────────────────────────────────────────────
  {
    id: 'q6',
    category: 'family',
    text: 'Has any first-degree relative been diagnosed with breast cancer?',
    helperText: 'First-degree relatives include mother, sister, or daughter.',
    type: 'single',
    options: [
      { label: 'Yes', value: 'yes', weight: 3 },
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Not sure', value: 'not_sure', weight: 1 },
    ],
    required: true,
  },
  {
    id: 'q7',
    category: 'family',
    text: 'Has any family member been diagnosed with ovarian cancer?',
    type: 'single',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Not sure', value: 'not_sure', weight: 1 },
    ],
    required: true,
  },
  {
    id: 'q8',
    category: 'family',
    text: 'Do you or any family member have BRCA1/BRCA2 gene test results?',
    helperText: 'BRCA1/2 are genes linked to higher breast cancer risk.',
    type: 'single',
    options: [
      { label: 'Yes, tested positive', value: 'positive', weight: 8 },
      { label: 'Yes, tested negative', value: 'negative', weight: 0 },
      { label: 'Not tested', value: 'not_tested', weight: 0 },
      { label: 'Not sure', value: 'not_sure', weight: 1 },
    ],
    required: true,
  },
  {
    id: 'q9',
    category: 'family',
    text: 'How many first-degree relatives have had breast cancer?',
    type: 'single',
    options: [
      { label: 'None', value: 'none', weight: 0 },
      { label: '1', value: '1', weight: 3 },
      { label: '2', value: '2', weight: 5 },
      { label: '3 or more', value: '3plus', weight: 7 },
    ],
    required: true,
  },

  // ─── Category 3: Symptoms ───────────────────────────────────────────────────
  {
    id: 'q10',
    category: 'symptoms',
    text: 'Have you noticed a new lump or thickening in your breast or underarm?',
    type: 'single',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Not sure', value: 'not_sure', weight: 1 },
    ],
    required: true,
  },
  {
    id: 'q11',
    category: 'symptoms',
    text: 'Have you noticed any change in the size or shape of your breast?',
    type: 'yesno',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q12',
    category: 'symptoms',
    text: 'Have you noticed any nipple discharge (other than during breastfeeding)?',
    type: 'yesno',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q13',
    category: 'symptoms',
    text: 'Is there any skin dimpling, puckering, or redness on your breast?',
    type: 'yesno',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q14',
    category: 'symptoms',
    text: 'Have you experienced unexplained breast pain that is persistent?',
    type: 'single',
    options: [
      { label: 'Yes, persistent', value: 'yes', weight: 2 },
      { label: 'Occasional', value: 'occasional', weight: 1 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q15',
    category: 'symptoms',
    text: 'Have you noticed any change in the nipple, such as it turning inward?',
    type: 'yesno',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
    ],
    required: true,
  },

  // ─── Category 4: Lifestyle & Hormonal Factors ───────────────────────────────
  {
    id: 'q16',
    category: 'lifestyle',
    text: 'Do you smoke or have you smoked regularly?',
    type: 'single',
    options: [
      { label: 'Current smoker', value: 'current', weight: 2 },
      { label: 'Former smoker', value: 'former', weight: 1 },
      { label: 'Never', value: 'never', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q17',
    category: 'lifestyle',
    text: 'How would you describe your alcohol consumption?',
    type: 'single',
    options: [
      { label: 'None', value: 'none', weight: 0 },
      { label: 'Occasional', value: 'occasional', weight: 0 },
      { label: 'Moderate (3–7 drinks/week)', value: 'moderate', weight: 1 },
      { label: 'Heavy (7+ drinks/week)', value: 'heavy', weight: 2 },
    ],
    required: true,
  },
  {
    id: 'q18',
    category: 'lifestyle',
    text: 'How would you rate your physical activity level?',
    type: 'single',
    options: [
      { label: 'Sedentary (little/no exercise)', value: 'sedentary', weight: 2 },
      { label: 'Light (1–2 days/week)', value: 'light', weight: 1 },
      { label: 'Moderate (3–4 days/week)', value: 'moderate', weight: 0 },
      { label: 'Active (5+ days/week)', value: 'active', weight: 0 },
    ],
    required: true,
  },
  {
    id: 'q19',
    category: 'lifestyle',
    text: 'Have you used hormone replacement therapy (HRT) for more than 5 years?',
    type: 'single',
    options: [
      { label: 'Yes', value: 'yes', weight: 2 },
      { label: 'No', value: 'no', weight: 0 },
      { label: 'Currently using', value: 'current', weight: 2 },
    ],
    required: true,
  },
  {
    id: 'q20',
    category: 'lifestyle',
    text: 'Are you currently breastfeeding or have you breastfed in the past?',
    helperText: 'Breastfeeding may reduce breast cancer risk.',
    type: 'single',
    options: [
      { label: 'Currently breastfeeding', value: 'current', weight: 0 },
      { label: 'Yes, in the past', value: 'past', weight: 0 },
      { label: 'Never', value: 'never', weight: 1 },
    ],
    required: false,
  },
];

export const QUESTION_CATEGORIES = {
  personal: { label: 'Personal History', count: 5, startIndex: 0 },
  family: { label: 'Family History', count: 4, startIndex: 5 },
  symptoms: { label: 'Symptoms', count: 6, startIndex: 9 },
  lifestyle: { label: 'Lifestyle & Hormonal', count: 5, startIndex: 15 },
};

export const TOTAL_QUESTIONS = QUESTIONS.length;
