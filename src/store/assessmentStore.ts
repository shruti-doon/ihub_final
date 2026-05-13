import { create } from 'zustand';
import { AssessmentRecord, AnswerRecord } from '../types';
import { saveAssessment, getAssessments } from '../services/storage/asyncStorageHelpers';

interface AssessmentState {
  records: AssessmentRecord[];
  currentAnswers: Record<string, AnswerRecord>;
  activeQuestionIndex: number;
  isLoading: boolean;

  loadRecords: () => Promise<void>;
  setAnswer: (questionId: string, answer: AnswerRecord) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  submitAssessment: (record: AssessmentRecord) => Promise<void>;
  resetCurrent: () => void;
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
  records: [],
  currentAnswers: {},
  activeQuestionIndex: 0,
  isLoading: false,

  loadRecords: async () => {
    set({ isLoading: true });
    const records = await getAssessments();
    set({ records, isLoading: false });
  },

  setAnswer: (questionId, answer) => {
    set(state => ({
      currentAnswers: { ...state.currentAnswers, [questionId]: answer },
    }));
  },

  nextQuestion: () => {
    set(state => ({ activeQuestionIndex: state.activeQuestionIndex + 1 }));
  },

  prevQuestion: () => {
    set(state => ({
      activeQuestionIndex: Math.max(0, state.activeQuestionIndex - 1),
    }));
  },

  submitAssessment: async (record) => {
    await saveAssessment(record);
    set(state => ({ records: [record, ...state.records] }));
  },

  resetCurrent: () => {
    set({ currentAnswers: {}, activeQuestionIndex: 0 });
  },
}));
