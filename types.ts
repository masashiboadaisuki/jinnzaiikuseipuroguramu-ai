
export type DayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface ProgramStep {
  id: string;
  title: string;
  schedule: string;
  details: string[];
  items_needed: string[];
  key_points: string[];
  isCompleted: boolean;
  source: 'ai' | 'human';
  startTime?: string; // "HH:MM" format
  endTime?: string;   // "HH:MM" format
  daysOfWeek?: DayOfWeek[];
}

export interface LevelData {
  levelName: string;
  levelDescription: string;
  steps: ProgramStep[];
}

export interface Roadmap {
  levels: LevelData[];
}

export interface UserGoal {
    topic: string;
    currentSituation: string;
    futureGoal: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// Represents the data for a single language
export interface LanguageSpecificData {
    roadmap: Roadmap | null;
    userPlans: ProgramStep[];
    userGoal: UserGoal | null;
}

// Represents the complete data structure for storage, holding both languages
export interface BilingualData {
    ja: LanguageSpecificData;
    en: LanguageSpecificData;
}


export interface PublicRoadmapMetadata {
  id: string;
  userGoal: UserGoal;
  kudos: number;
  publishedAt: string; // ISO string date
  stepCount: number;
  levelCount: number;
  publisherId: string; // Changed from publisherEmail for privacy
}

export interface PublicRoadmap extends PublicRoadmapMetadata {
  roadmap: Roadmap;
}

// Represents the currently logged-in user's session data
export interface UserSession {
    email: string;
    userId: string;
}
