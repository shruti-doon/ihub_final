import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, AssessmentRecord, SelfExamRecord, ChatSession } from '../../types';

const KEYS = {
  USER_PROFILE: 'user_profile',
  AUTH_TOKEN: 'auth_token',
  ASSESSMENTS: 'assessments',
  SELF_EXAM_LOG: 'self_exam_log',
  CHAT_SESSIONS: 'chat_sessions',
} as const;

// ─── User Profile ─────────────────────────────────────────────────────────────
export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return raw ? JSON.parse(raw) : null;
}

// ─── Auth Token ───────────────────────────────────────────────────────────────
export async function saveAuthToken(token: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
}

export async function getAuthToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.AUTH_TOKEN);
}

export async function clearAuthToken(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
}

// ─── Assessments ──────────────────────────────────────────────────────────────
export async function saveAssessment(record: AssessmentRecord): Promise<void> {
  const existing = await getAssessments();
  existing.unshift(record);
  await AsyncStorage.setItem(KEYS.ASSESSMENTS, JSON.stringify(existing));
}

export async function getAssessments(): Promise<AssessmentRecord[]> {
  const raw = await AsyncStorage.getItem(KEYS.ASSESSMENTS);
  return raw ? JSON.parse(raw) : [];
}

// ─── Self Exam Log ────────────────────────────────────────────────────────────
export async function saveSelfExam(record: SelfExamRecord): Promise<void> {
  const existing = await getSelfExamLog();
  existing.unshift(record);
  await AsyncStorage.setItem(KEYS.SELF_EXAM_LOG, JSON.stringify(existing));
}

export async function getSelfExamLog(): Promise<SelfExamRecord[]> {
  const raw = await AsyncStorage.getItem(KEYS.SELF_EXAM_LOG);
  return raw ? JSON.parse(raw) : [];
}

// ─── Chat Sessions ────────────────────────────────────────────────────────────
export async function saveChatSession(session: ChatSession): Promise<void> {
  const existing = await getChatSessions();
  const idx = existing.findIndex(s => s.id === session.id);
  if (idx >= 0) existing[idx] = session;
  else existing.unshift(session);
  await AsyncStorage.setItem(KEYS.CHAT_SESSIONS, JSON.stringify(existing));
}

export async function getChatSessions(): Promise<ChatSession[]> {
  const raw = await AsyncStorage.getItem(KEYS.CHAT_SESSIONS);
  return raw ? JSON.parse(raw) : [];
}

// ─── Clear All ────────────────────────────────────────────────────────────────
export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
