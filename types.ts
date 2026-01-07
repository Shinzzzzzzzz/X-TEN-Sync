
export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export type FlowStep = 
  | 'welcome' 
  | 'collect_name' 
  | 'collect_email' 
  | 'collect_phone' 
  | 'collect_study_hours'
  | 'ask_problem' 
  | 'completed'
  | 'agent_handoff';

export interface UserInfo {
  name: string;
  email?: string;
  phone?: string;
  studyHours?: number;
  visitCount: number;
  threadGUID: string;
}

export interface AppVariables {
  system: {
    timestamp: string;
    threadGUID: string;
    sheetUrl?: string;
  };
  global: {
    user_name: string;
    user_email: string;
    user_phone: string;
  };
  local: {
    problem_type: string;
    current_study_hours: string;
    integration_status: 'idle' | 'syncing' | 'connected' | 'error';
  };
  input: {
    last_user_query: string;
  };
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  isActionLog?: boolean;
  groundingSources?: Array<{
    title: string;
    uri: string;
  }>;
}

export interface StudyPlanItem {
  day: string;
  tasks: string[];
  focus: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export type AppView = 'chat' | 'planner' | 'flashcards' | 'archive' | 'docs';

export interface IntegrationConfig {
  webhookUrl: string;
  googleSheetId: string;
  isEnabled: boolean;
}
