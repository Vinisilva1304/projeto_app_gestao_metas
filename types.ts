export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface GoalProgress {
  id: number;
  goal_id: number;
  date: string;
  value: number;
  notes?: string;
}

export interface Goal {
  id: number;
  title: string;
  description?: string;
  category: string;
  start_date: string;
  due_date: string;
  is_completed: boolean;
  reminder: 'none' | '1day' | '3days' | '1week';
  owner_id: number;
  progress_records: GoalProgress[];
}

export type GoalCreate = Omit<Goal, 'id' | 'start_date' | 'is_completed' | 'owner_id' | 'progress_records'>;
export type GoalUpdate = Partial<GoalCreate> & { is_completed?: boolean };
export type GoalProgressCreate = Omit<GoalProgress, 'id' | 'goal_id' | 'date'>;


export interface HabitLog {
  id: number;
  habit_id: number;
  date: string;
  is_completed: boolean;
  notes?: string;
}

export interface Habit {
  id: number;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  reminder_time?: string;
  category: string;
  stem?: string; // For habit stacking
  is_active: boolean;
  owner_id: number;
  logs: HabitLog[];
}

export type HabitCreate = Omit<Habit, 'id' | 'owner_id' | 'is_active' | 'logs'>;
export type HabitUpdate = Partial<HabitCreate> & { is_active?: boolean };
export type HabitLogCreate = Pick<HabitLog, 'notes'>;

// Enhanced AI Suggestion Types
export interface AISuggestedHabit {
    title: string;
    frequency: 'daily' | 'weekly';
}

export interface AISuggestedMilestone {
    title: string;
    description: string;
}

export interface AISuggestion {
    goalTitle: string;
    goalDescription: string;
    milestones: AISuggestedMilestone[];
    habits: AISuggestedHabit[];
}