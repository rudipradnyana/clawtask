export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: PriorityLevel;
  category: string;
  dueDate?: string;
  dueTime?: string;
  notes?: string;
  source: 'web' | 'siri' | 'openclaw' | 'api';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface SystemInfo {
  success: boolean;
  appUrl: string;
  apiKey: string;
  endpoints: {
    getTodos: string;
    createTodo: string;
    agentCommand: string;
    siriSummary: string;
    calendarIcs: string;
  };
  siriShortcutGuide: {
    url: string;
    method: string;
    headers: Record<string, string>;
    bodyTemplate: Record<string, any>;
  };
  openclawGuide: {
    toolName: string;
    description: string;
    apiUrl: string;
    apiKey: string;
  };
}
