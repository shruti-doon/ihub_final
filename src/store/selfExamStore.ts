import { create } from 'zustand';
import { SelfExamRecord } from '../types';
import { saveSelfExam, getSelfExamLog } from '../services/storage/asyncStorageHelpers';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

interface SelfExamState {
  records: SelfExamRecord[];
  activeSteps: Set<number>;
  findings: string;
  hasUnusualFindings: boolean;
  selectedSymptoms: Set<string>;
  
  loadRecords: () => Promise<void>;
  toggleStep: (stepIndex: number) => void;
  setFindings: (text: string) => void;
  toggleSymptom: (symptom: string) => void;
  setHasUnusual: (val: boolean) => void;
  saveExam: () => Promise<void>;
  resetExam: () => void;
}

export const useSelfExamStore = create<SelfExamState>((set, get) => ({
  records: [],
  activeSteps: new Set(),
  findings: '',
  hasUnusualFindings: false,
  selectedSymptoms: new Set(),

  loadRecords: async () => {
    const records = await getSelfExamLog();
    set({ records });
  },

  toggleStep: (stepIndex) => {
    set(state => {
      const newSteps = new Set(state.activeSteps);
      if (newSteps.has(stepIndex)) newSteps.delete(stepIndex);
      else newSteps.add(stepIndex);
      return { activeSteps: newSteps };
    });
  },

  setFindings: (text) => set({ findings: text }),

  toggleSymptom: (symptom) => {
    set(state => {
      const symps = new Set(state.selectedSymptoms);
      if (symps.has(symptom)) symps.delete(symptom);
      else symps.add(symptom);
      return { selectedSymptoms: symps };
    });
  },

  setHasUnusual: (val) => set({ hasUnusualFindings: val }),

  saveExam: async () => {
    const { activeSteps, findings, hasUnusualFindings, selectedSymptoms } = get();
    const record: SelfExamRecord = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      stepsCompleted: Array.from(activeSteps),
      findings,
      unusualFindings: hasUnusualFindings,
      symptoms: Array.from(selectedSymptoms),
    };
    await saveSelfExam(record);
    set(state => ({ records: [record, ...state.records] }));
    get().resetExam();
  },

  resetExam: () => set({
    activeSteps: new Set(),
    findings: '',
    hasUnusualFindings: false,
    selectedSymptoms: new Set()
  }),
}));
