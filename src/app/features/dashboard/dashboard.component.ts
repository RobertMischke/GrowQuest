import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { RoutineService, RewardService, ScheduleService } from '../../core/services';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <div class="dashboard">
      <header class="dashboard-header">
        <h1>Hallo! 👋</h1>
        <p class="date">{{ today | date:'EEEE, d. MMMM yyyy':'':'de' }}</p>
        <div class="points-badge" (click)="goToStore()" role="button" tabindex="0"
             (keydown.enter)="goToStore()" (keydown.space)="goToStore()">
          <span class="points-icon">⭐</span>
          <span class="points-value">{{ points() }}</span>
          <span class="points-label">Punkte</span>
        </div>
      </header>

      @if (nextRoutine(); as next) {
        <section class="next-up card" aria-label="Nächste Routine">
          <div class="next-up-label">Als Nächstes</div>
          <div class="next-up-content">
            <span class="next-up-icon">{{ next.icon }}</span>
            <div class="next-up-info">
              <h2>{{ next.title }}</h2>
              @if (next.scheduledTime) {
                <span class="time-badge">{{ next.scheduledTime }} Uhr</span>
              }
            </div>
          </div>
          <button class="btn btn-primary btn-lg" (click)="startRoutine(next.id)">
            Jetzt starten 🚀
          </button>
        </section>
      }

      @if (todayAppointments().length) {
        <section class="section" aria-label="Termine heute">
          <h3 class="section-title">Termine heute</h3>
          <div class="appointment-list">
            @for (apt of todayAppointments(); track apt.id) {
              <div class="appointment-card card-sm">
                <span class="apt-icon">{{ apt.icon }}</span>
                <div class="apt-info">
                  <span class="apt-title">{{ apt.title }}</span>
                  <span class="apt-time">{{ apt.startTime }} Uhr
                    @if (apt.endTime) { – {{ apt.endTime }} Uhr }
                  </span>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <section class="section" aria-label="Routinen heute">
        <h3 class="section-title">Routinen heute</h3>
        <div class="routine-list">
          @for (routine of todayRoutines(); track routine.id) {
            <div class="routine-card card-sm"
                 [class.completed]="isCompleted(routine.id)"
                 (click)="onRoutineClick(routine.id)"
                 role="button" tabindex="0"
                 (keydown.enter)="onRoutineClick(routine.id)"
                 (keydown.space)="onRoutineClick(routine.id)">
              <span class="routine-icon">{{ routine.icon }}</span>
              <div class="routine-info">
                <span class="routine-title">{{ routine.title }}</span>
                @if (routine.scheduledTime) {
                  <span class="routine-time">{{ routine.scheduledTime }} Uhr</span>
                }
              </div>
              <div class="routine-status">
                @if (isCompleted(routine.id)) {
                  <span class="status-done">✅</span>
                } @else if (isOverdue(routine)) {
                  <span class="status-overdue">⏰</span>
                } @else {
                  <span class="status-points">+{{ routine.rewardPoints }}⭐</span>
                }
              </div>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard { padding: 1rem; padding-bottom: 5rem; }
    .dashboard-header {
      text-align: center;
      margin-bottom: 1.5rem;
      h1 { font-size: 1.75rem; margin: 0; }
      .date { color: var(--text-secondary); margin: 0.25rem 0 1rem; font-size: 0.9rem; }
    }
    .points-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--surface);
      border: 2px solid var(--primary);
      border-radius: 2rem;
      padding: 0.5rem 1.25rem;
      cursor: pointer;
      transition: transform 0.15s;
      &:hover, &:focus-visible { transform: scale(1.05); }
      .points-icon { font-size: 1.25rem; }
      .points-value { font-size: 1.25rem; font-weight: 700; color: var(--primary); }
      .points-label { font-size: 0.85rem; color: var(--text-secondary); }
    }

    .next-up {
      text-align: center;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      .next-up-label {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-secondary);
        margin-bottom: 0.75rem;
      }
      .next-up-content {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        margin-bottom: 1rem;
        .next-up-icon { font-size: 2.5rem; }
        h2 { margin: 0; font-size: 1.35rem; }
      }
      .time-badge {
        display: inline-block;
        background: var(--primary-light);
        color: var(--primary);
        padding: 0.2rem 0.6rem;
        border-radius: 0.75rem;
        font-size: 0.8rem;
        font-weight: 600;
      }
    }

    .section { margin-bottom: 1.5rem; }
    .section-title {
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 0.75rem;
      color: var(--text-secondary);
    }

    .appointment-list, .routine-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .appointment-card, .routine-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
    }

    .apt-icon, .routine-icon { font-size: 1.5rem; flex-shrink: 0; }
    .apt-info, .routine-info {
      display: flex; flex-direction: column; flex: 1; min-width: 0;
    }
    .apt-title, .routine-title { font-weight: 600; font-size: 0.95rem; }
    .apt-time, .routine-time { font-size: 0.8rem; color: var(--text-secondary); }

    .routine-card {
      cursor: pointer;
      transition: transform 0.15s;
      &:hover, &:focus-visible { transform: translateX(4px); }
      &.completed { opacity: 0.6; }
    }

    .routine-status {
      flex-shrink: 0;
      .status-done { font-size: 1.25rem; }
      .status-overdue { font-size: 1.25rem; animation: pulse 1.5s infinite; }
      .status-points { font-size: 0.8rem; font-weight: 600; color: var(--primary); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `],
})
export class DashboardComponent {
  private router = inject(Router);
  private routineService = inject(RoutineService);
  private rewardService = inject(RewardService);
  private scheduleService = inject(ScheduleService);

  readonly today = new Date();
  readonly points = this.rewardService.currentPoints;
  readonly todayAppointments = this.scheduleService.todayAppointments;
  readonly completedIds = this.rewardService.getTodayCompletedRoutineIds;

  readonly todayRoutines = computed(() => {
    return this.routineService.routines()
      .filter((r) => r.scheduledTime)
      .sort((a, b) => (a.scheduledTime ?? '').localeCompare(b.scheduledTime ?? ''));
  });

  readonly nextRoutine = computed(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const completed = this.rewardService.getTodayCompletedRoutineIds();
    return this.todayRoutines().find(
      (r) => !completed.includes(r.id) && (r.scheduledTime ?? '') >= currentTime
    ) ?? this.todayRoutines().find((r) => !completed.includes(r.id));
  });

  isCompleted(routineId: string): boolean {
    return this.rewardService.isRoutineCompletedToday(routineId);
  }

  isOverdue(routine: { scheduledTime?: string }): boolean {
    if (!routine.scheduledTime) return false;
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return routine.scheduledTime < currentTime;
  }

  startRoutine(id: string): void {
    this.router.navigate(['/routines', id, 'run']);
  }

  onRoutineClick(id: string): void {
    if (this.isCompleted(id)) return;
    this.startRoutine(id);
  }

  goToStore(): void {
    this.router.navigate(['/store']);
  }
}
