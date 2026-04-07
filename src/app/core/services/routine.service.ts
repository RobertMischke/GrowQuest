import { Injectable, inject, signal, computed } from '@angular/core';
import { Routine, RoutineProgress } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private storage = inject(StorageService);

  readonly routines = signal<Routine[]>([]);
  readonly activeProgress = signal<RoutineProgress | null>(null);

  readonly scheduledRoutines = computed(() =>
    this.routines().filter((r) => r.scheduledTime)
  );

  constructor() {
    this.loadRoutines();
  }

  private loadRoutines(): void {
    const saved = this.storage.load<Routine[]>(this.storage.keys.routines);
    if (saved?.length) {
      this.routines.set(saved);
    } else {
      this.loadDemoData();
    }
  }

  private async loadDemoData(): Promise<void> {
    try {
      const response = await fetch('assets/data/routines.json');
      const data = (await response.json()) as Routine[];
      this.routines.set(data);
      this.storage.save(this.storage.keys.routines, data);
    } catch {
      console.error('Failed to load demo routines');
    }
  }

  getRoutineById(id: string): Routine | undefined {
    return this.routines().find((r) => r.id === id);
  }

  startRoutine(routineId: string): RoutineProgress | null {
    const routine = this.getRoutineById(routineId);
    if (!routine) return null;

    const progress: RoutineProgress = {
      routineId,
      currentStepIndex: 0,
      completedStepIds: [],
      startedAt: new Date().toISOString(),
      status: 'in-progress',
    };
    this.activeProgress.set(progress);
    return progress;
  }

  completeStep(stepId: string): RoutineProgress | null {
    const progress = this.activeProgress();
    if (!progress) return null;

    const routine = this.getRoutineById(progress.routineId);
    if (!routine) return null;

    const updated: RoutineProgress = {
      ...progress,
      completedStepIds: [...progress.completedStepIds, stepId],
      currentStepIndex: progress.currentStepIndex + 1,
    };

    const requiredSteps = routine.steps.filter((s) => !s.isOptional);
    const allRequiredDone = requiredSteps.every((s) =>
      updated.completedStepIds.includes(s.id)
    );

    if (updated.currentStepIndex >= routine.steps.length || allRequiredDone && updated.currentStepIndex >= routine.steps.length) {
      updated.status = 'completed';
    }

    this.activeProgress.set(updated);
    return updated;
  }

  skipStep(): RoutineProgress | null {
    const progress = this.activeProgress();
    if (!progress) return null;

    const routine = this.getRoutineById(progress.routineId);
    if (!routine) return null;

    const updated: RoutineProgress = {
      ...progress,
      currentStepIndex: progress.currentStepIndex + 1,
    };

    if (updated.currentStepIndex >= routine.steps.length) {
      updated.status = 'completed';
    }

    this.activeProgress.set(updated);
    return updated;
  }

  finishRoutine(): void {
    const progress = this.activeProgress();
    if (progress) {
      this.activeProgress.set({ ...progress, status: 'completed' });
    }
  }

  abandonRoutine(): void {
    this.activeProgress.set(null);
  }

  saveRoutines(routines: Routine[]): void {
    this.routines.set(routines);
    this.storage.save(this.storage.keys.routines, routines);
  }

  async resetToDemo(): Promise<void> {
    this.storage.remove(this.storage.keys.routines);
    await this.loadDemoData();
  }
}
