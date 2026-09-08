// ===== RE:ME Type Definitions =====
// These types mirror the database schema and the REST API contract
// that the Spring Boot backend will expose.

export type CapsuleStatus = 'locked' | 'ready' | 'opened';

export type ResponseType = 'past' | 'present';

export type Category =
  | 'Memory'
  | 'Goal'
  | 'Prediction'
  | 'Question'
  | 'Message'
  | 'Other';

export type Mood =
  | 'Happy'
  | 'Excited'
  | 'Calm'
  | 'Nostalgic'
  | 'Hopeful'
  | 'Reflective'
  | 'Anxious'
  | 'Grateful'
  | 'Sad'
  | 'Determined';

export interface Profile {
  id: string;
  display_name: string;
  created_at: string;
}

export interface Capsule {
  id: string;
  user_id: string;
  title: string;
  message: string;
  mood: string | null;
  category: string | null;
  tags: string[];
  location: string | null;
  photo_url: string | null;
  song: string | null;
  quote: string | null;
  unlock_date: string;
  status: string; // 'locked' or 'opened' in DB
  created_at: string;
}

export interface CapsuleWithDetails extends Capsule {
  questions: CapsuleQuestion[];
  responses: CapsuleResponse[];
  reflection?: Reflection | null;
}

export interface CapsuleQuestion {
  id: string;
  capsule_id: string;
  question_text: string;
  is_custom: boolean;
  created_at: string;
}

export interface CapsuleResponse {
  id: string;
  capsule_id: string;
  question_id: string;
  user_id: string;
  answer: string;
  response_type: ResponseType;
  created_at: string;
}

export interface Reflection {
  id: string;
  capsule_id: string;
  user_id: string;
  content: string;
  growth_score: number;
  created_at: string;
}

// ===== DTOs for API layer =====

export interface RegisterDTO {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface CreateCapsuleDTO {
  title: string;
  message: string;
  mood: string;
  category: string;
  tags: string[];
  location: string;
  photo_url: string | null;
  song: string;
  quote: string;
  unlock_date: string;
  questions: { question_text: string; is_custom: boolean }[];
  past_responses: { question_text: string; answer: string }[];
}

export interface SavePresentResponsesDTO {
  responses: { question_id: string; answer: string }[];
}

export interface CreateReflectionDTO {
  capsule_id: string;
  content: string;
  growth_score: number;
}

export interface DashboardStats {
  total: number;
  locked: number;
  ready: number;
  opened: number;
}

// Helper: compute effective status from DB status + unlock date
export function getEffectiveStatus(capsule: Capsule): CapsuleStatus {
  if (capsule.status === 'opened') return 'opened';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const unlock = new Date(capsule.unlock_date + 'T00:00:00');
  return unlock <= today ? 'ready' : 'locked';
}

export const DEFAULT_QUESTIONS = [
  'Where do you think you will be one year from now?',
  'What are you most worried about right now?',
  'What do you hope you have achieved?',
  'What skill do you want to learn?',
];

export const CATEGORIES: Category[] = [
  'Memory',
  'Goal',
  'Prediction',
  'Question',
  'Message',
  'Other',
];

export const MOODS: Mood[] = [
  'Happy',
  'Excited',
  'Calm',
  'Nostalgic',
  'Hopeful',
  'Reflective',
  'Anxious',
  'Grateful',
  'Sad',
  'Determined',
];

export const MOOD_EMOJIS: Record<string, string> = {
  Happy: '😊',
  Excited: '🤩',
  Calm: '😌',
  Nostalgic: '🥹',
  Hopeful: '🤞',
  Reflective: '🧐',
  Anxious: '😰',
  Grateful: '🙏',
  Sad: '😢',
  Determined: '😤',
};
