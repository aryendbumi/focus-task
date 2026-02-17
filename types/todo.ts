export interface BrainDumpItem {
  id: string;
  text: string;
  createdAt: string; // ISO string
}

export type DoneStyle = 'scratch' | 'scribble' | 'check' | 'double' | 'triple';

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  doneStyle?: DoneStyle;
  promotedAt: string; // ISO string
  doneAt?: string; // ISO string
}

export interface Page {
  date: string; // YYYY-MM-DD
  brainDump: BrainDumpItem[];
  todos: TodoItem[]; // Max 3 items
}

export interface AppSettings {
  historyEnabled: boolean;
  retentionDays: number; // 7, 30, 90, or -1 (forever)
}

export interface LedgerState {
  currentPage: Page;
  settings: AppSettings;
  history: Page[]; // Only populated if historyEnabled is true
  
  // Transient/Session state (not necessarily persisted in the same way, but good to track)
  lastOpenDate: string; // To detect if we need to show "yesterday" or flip page
}
