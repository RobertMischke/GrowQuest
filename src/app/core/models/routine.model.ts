export interface RoutineStep {
  id: string;
  title: string;
  description: string;
  icon?: string;
  estimatedDurationSeconds?: number;
  isOptional: boolean;
  audioCue?: string;
  checkText?: string;
}

export interface Routine {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  estimatedDurationMinutes: number;
  rewardPoints: number;
  scheduledTime?: string;
  steps: RoutineStep[];
}

export interface RoutineProgress {
  routineId: string;
  currentStepIndex: number;
  completedStepIds: string[];
  startedAt: string;
  status: 'in-progress' | 'completed' | 'abandoned';
}

export interface CompletedRoutine {
  routineId: string;
  completedAt: string;
  pointsEarned: number;
}
