// ─── Auth Types ──────────────────────────────────────────────────────────────
export interface UserProfile {
  userId: string;
  phone: string;
  name: string;
  dob?: string;
  profilePhoto?: string;
  createdAt: string;
}

// ─── Assessment Types ─────────────────────────────────────────────────────────
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AnswerRecord {
  questionId: string;
  questionText: string;
  answer: string | number | string[];
  category: string;
  weight: number;
}

export interface AssessmentRecord {
  id: string;
  timestamp: string;
  answers: AnswerRecord[];
  totalScore: number;
  riskLevel: RiskLevel;
  recommendation: string;
}

export interface RiskFactors {
  age: number;
  personalHistory: number;
  familyHistory: number;
  brcaPositive: boolean;
  symptoms: number;
  lifestyle: number;
  hormonalFactors: number;
}

// ─── Question Types ───────────────────────────────────────────────────────────
export type QuestionType = 'single' | 'yesno' | 'multi' | 'slider';
export type QuestionCategory = 'personal' | 'family' | 'symptoms' | 'lifestyle';

export interface QuestionOption {
  label: string;
  value: string;
  weight: number;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  text: string;
  helperText?: string;
  type: QuestionType;
  options?: QuestionOption[];
  sliderMin?: number;
  sliderMax?: number;
  required: boolean;
}

// ─── Chat Types ───────────────────────────────────────────────────────────────
export interface ChatSource {
  name: string;
  url?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: ChatSource[];
}

export interface ChatSession {
  id: string;
  startedAt: string;
  messages: ChatMessage[];
}

// ─── Self Exam Types ──────────────────────────────────────────────────────────
export interface SelfExamRecord {
  id: string;
  timestamp: string;
  stepsCompleted: number[];
  findings: string;
  unusualFindings: boolean;
  symptoms: string[];
}

// ─── Navigation Types ─────────────────────────────────────────────────────────
export type AuthStackParamList = {
  Splash: undefined;
  Landing: undefined;
  Login: undefined;
  OTPVerification: { phone: string; countryCode: string };
};

export type MainTabParamList = {
  Home: undefined;
  Assessment: undefined;
  SelfExam: undefined;
  Chat: undefined;
};

export type AssessmentStackParamList = {
  AssessmentList: undefined;
  Questionnaire: undefined;
  Result: { assessmentId: string };
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
