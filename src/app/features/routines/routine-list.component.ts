import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { RoutineService, RewardService } from '../../core/services';

@Component({
  selector: 'app-routine-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="routine-list-page">
      <header class="page-header">
        <h1>Meine Routinen</h1>
      </header>

      <div class="routines-grid">
        @for (routine of routineService.routines(); track routine.id) {
          <div class="routine-card card"
               [style.border-left-color]="routine.color"
               (click)="openRoutine(routine.id)"
               role="button" tabindex="0"
               (keydown.enter)="openRoutine(routine.id)"
               (keydown.space)="openRoutine(routine.id)">
            <div class="card-top">
              <span class="routine-emoji">{{ routine.icon }}</span>
              @if (isCompleted(routine.id)) {
                <span class="done-badge" aria-label="Erledigt">✅</span>
              }
            </div>
            <h2 class="routine-name">{{ routine.title }}</h2>
            <p class="routine-desc">{{ routine.description }}</p>
            <div class="routine-meta">
              @if (routine.scheduledTime) {
                <span class="meta-item">🕐 {{ routine.scheduledTime }}</span>
              }
              <span class="meta-item">⏱ {{ routine.estimatedDurationMinutes }} Min.</span>
              <span class="meta-item points">⭐ {{ routine.rewardPoints }}</span>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .routine-list-page { padding: 1rem; padding-bottom: 5rem; }
    .page-header {
      margin-bottom: 1.25rem;
      h1 { font-size: 1.5rem; margin: 0; }
    }

    .routines-grid {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .routine-card {
      border-left: 4px solid transparent;
      cursor: pointer;
      padding: 1rem;
      transition: transform 0.15s;
      &:hover, &:focus-visible { transform: translateY(-2px); }
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .routine-emoji { font-size: 2rem; }
    .done-badge { font-size: 1.25rem; }

    .routine-name { font-size: 1.15rem; margin: 0 0 0.25rem; }
    .routine-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin: 0 0 0.75rem;
      line-height: 1.4;
    }

    .routine-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      .meta-item {
        font-size: 0.8rem;
        background: var(--bg);
        padding: 0.2rem 0.5rem;
        border-radius: 0.5rem;
        &.points { color: var(--primary); font-weight: 600; }
      }
    }
  `],
})
export class RoutineListComponent {
  private router = inject(Router);
  readonly routineService = inject(RoutineService);
  private rewardService = inject(RewardService);

  isCompleted(routineId: string): boolean {
    return this.rewardService.isRoutineCompletedToday(routineId);
  }

  openRoutine(id: string): void {
    this.router.navigate(['/routines', id, 'run']);
  }
}
