import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ScheduleService, RoutineService, RewardService } from '../../core/services';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-schedule',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <div class="schedule-page">
      <header class="page-header">
        <h1>Tagesplan 📅</h1>
        <p class="date">{{ today | date:'EEEE, d. MMMM':'':'de' }}</p>
      </header>

      <div class="timeline">
        @for (entry of timelineEntries(); track entry.id) {
          <div class="timeline-entry"
               [class.is-routine]="entry.isRoutine"
               [class.is-appointment]="!entry.isRoutine"
               [class.completed]="entry.completed"
               (click)="entry.isRoutine ? startRoutine(entry.routineId!) : null"
               [attr.role]="entry.isRoutine ? 'button' : null"
               [attr.tabindex]="entry.isRoutine ? 0 : null"
               (keydown.enter)="entry.isRoutine ? startRoutine(entry.routineId!) : null"
               (keydown.space)="entry.isRoutine ? startRoutine(entry.routineId!) : null">
            <div class="timeline-time">
              <span>{{ entry.time }}</span>
            </div>
            <div class="timeline-dot"
              [style.background]="entry.color ?? 'var(--text-secondary)'"></div>
            <div class="timeline-content card-sm">
              <div class="entry-header">
                <span class="entry-icon">{{ entry.icon }}</span>
                <span class="entry-title">{{ entry.title }}</span>
                @if (entry.completed) {
                  <span class="entry-done">✅</span>
                }
              </div>
              @if (entry.description) {
                <p class="entry-desc">{{ entry.description }}</p>
              }
              @if (entry.endTime) {
                <span class="entry-end">bis {{ entry.endTime }} Uhr</span>
              }
              @if (entry.isRoutine && !entry.completed) {
                <span class="entry-points">+{{ entry.points }}⭐</span>
              }
            </div>
          </div>
        }

        @if (!timelineEntries().length) {
          <div class="empty-state">
            <p>Heute ist noch nichts geplant.</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .schedule-page { padding: 1rem; padding-bottom: 5rem; }
    .page-header {
      margin-bottom: 1.5rem;
      h1 { font-size: 1.5rem; margin: 0; }
      .date { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.9rem; }
    }

    .timeline { display: flex; flex-direction: column; gap: 0; }

    .timeline-entry {
      display: grid;
      grid-template-columns: 3.5rem auto 1fr;
      gap: 0.75rem;
      align-items: start;
      padding: 0.5rem 0;
      position: relative;

      &.is-routine { cursor: pointer; }
      &.completed { opacity: 0.6; }

      &::before {
        content: '';
        position: absolute;
        left: calc(3.5rem + 0.3rem);
        top: 1.75rem;
        bottom: -0.5rem;
        width: 2px;
        background: var(--border);
      }
      &:last-child::before { display: none; }
    }

    .timeline-time {
      text-align: right;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      padding-top: 0.6rem;
    }
    .timeline-dot {
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 50%;
      margin-top: 0.7rem;
      flex-shrink: 0;
      z-index: 1;
    }

    .timeline-content {
      padding: 0.6rem 0.75rem;
    }
    .entry-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .entry-icon { font-size: 1.25rem; }
    .entry-title { font-weight: 600; font-size: 0.95rem; }
    .entry-done { font-size: 0.9rem; }
    .entry-desc { font-size: 0.8rem; color: var(--text-secondary); margin: 0.25rem 0 0; }
    .entry-end { font-size: 0.75rem; color: var(--text-secondary); }
    .entry-points { font-size: 0.8rem; font-weight: 600; color: var(--primary); margin-left: auto; }

    .empty-state { text-align: center; padding: 2rem; color: var(--text-secondary); }
  `],
})
export class ScheduleComponent {
  private router = inject(Router);
  private scheduleService = inject(ScheduleService);
  private routineService = inject(RoutineService);
  private rewardService = inject(RewardService);

  readonly today = new Date();

  readonly timelineEntries = computed(() => {
    const appointments = this.scheduleService.todayAppointments().map((a) => ({
      id: a.id,
      time: a.startTime,
      endTime: a.endTime,
      title: a.title,
      description: a.description,
      icon: a.icon,
      color: null as string | null,
      isRoutine: false,
      routineId: null as string | null,
      points: 0,
      completed: false,
    }));

    const routines = this.routineService.scheduledRoutines().map((r) => ({
      id: `routine-${r.id}`,
      time: r.scheduledTime!,
      endTime: null as string | null | undefined,
      title: r.title,
      description: r.description,
      icon: r.icon,
      color: r.color,
      isRoutine: true,
      routineId: r.id,
      points: r.rewardPoints,
      completed: this.rewardService.isRoutineCompletedToday(r.id),
    }));

    return [...appointments, ...routines].sort((a, b) =>
      a.time.localeCompare(b.time)
    );
  });

  startRoutine(routineId: string): void {
    this.router.navigate(['/routines', routineId, 'run']);
  }
}
