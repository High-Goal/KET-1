
export enum LessonType {
  VOCABULARY = 'VOCABULARY',
  GRAMMAR = 'GRAMMAR',
  READING = 'READING',
  SPEAKING = 'SPEAKING',
  LISTENING = 'LISTENING',
  MOCK_EXAM = 'MOCK_EXAM'
}

export interface Word {
  id: string;
  term: string;
  definition: string;
  example: string;
  level: number; // 0-5 (SM-2 mastery)
  nextReview: number; // Timestamp
  theme: string;
}

export interface SkillTask {
  id: string;
  type: LessonType;
  title: string;
  description: string;
  content: any; // Flexible for different KET parts
  completed: boolean;
}

export interface DailyMission {
  day: number;
  theme: string;
  storyLine: string;
  vocabBlock: { words: string[]; duration: number }; // 60m
  skillsBlock: { tasks: SkillTask[]; duration: number }; // 90m
  reviewBlock: { duration: number }; // 30m
}

export interface UserProgress {
  currentDay: number;
  stars: number;
  rank: string;
  inventory: string[];
  vocabMastery: Record<string, number>; // wordId: level
  completedSessions: string[]; // day-block
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
