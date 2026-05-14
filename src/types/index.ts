// Types for FocusFlow Productivity App

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  dueTime?: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  tags: string[];
  completed: boolean;
  subtasks: Subtask[];
  recurring?: RecurringPattern;
  createdAt: string;
  updatedAt: string;
  isPrivate?: boolean;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface RecurringPattern {
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  interval?: number;
  daysOfWeek?: number[];
  endDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  targetDate?: string;
  progress: number;
  milestones: Milestone[];
  linkedTaskIds: string[];
  createdAt: string;
  isPrivate?: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  type: 'daily' | 'temporary';
  frequency: number;
  streak: number;
  completedDates: string[];
  startDate: string;
  endDate?: string;
  reminderTime?: string;
  color: string;
  isPrivate?: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  linkedTaskId?: string;
  linkedGoalId?: string;
  mood?: MoodType;
  createdAt: string;
  updatedAt: string;
  isPrivate?: boolean;
}

export type MoodType = 'happy' | 'neutral' | 'sad' | 'excited' | 'stressed' | 'calm';

export interface Template {
  id: string;
  name: string;
  description: string;
  type: 'tasks' | 'habits' | 'goals';
  items: any[];
  category: string;
}

export interface AppSettings {
  darkMode: boolean;
  appLock: boolean;
  pin?: string; // Deprecated - kept for backward compatibility
  hashedPin?: string; // Server-side hashed PIN
  firstRunComplete?: boolean; // Track if initial setup is done
  theme: string;
  fontSize: 'small' | 'medium' | 'large';
  notifications: boolean;
  soundEnabled: boolean;
}

export interface DailyReview {
  date: string;
  completedTasks: number;
  missedTasks: number;
  completedHabits: number;
  mood?: MoodType;
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  type: 'task' | 'habit' | 'goal' | 'deadline';
  title: string;
  date: string;
  completed?: boolean;
  priority?: string;
}
