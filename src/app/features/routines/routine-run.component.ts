import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RoutineService, RewardService, AudioFeedbackService } from '../../core/services';
import { Routine, RoutineStep } from '../../core/models';

@Component({
  selector: 'app-routine-run',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (routine(); as r) {
      <div class="routine-run" [style.--routine-color]="r.color">
        @if (isComplete()) {
          <!-- CELEBRATION SCREEN -->
          <div class="celebration">
            <div class="celebration-emoji" aria-hidden="true">🎉</div>
            <h1>Super gemacht!</h1>
            <p class="celebration-routine">{{ r.title }} erledigt!</p>
            <div class="points-earned">
              <span class="pts-icon">⭐</span>
              <span class="pts-value">+{{ r.rewardPoints }}</span>
              <span class="pts-label">Punkte!</span>
            </div>
            <button class="btn btn-primary btn-lg" (click)="goHome()">
              Zurück 🏠
            </button>
          </div>
        } @else {
          <!-- STEP VIEW -->
          <header class="run-header">
            <button class="btn-icon" (click)="confirmAbandon()" aria-label="Abbrechen">✕</button>
            <div class="run-title">
              <span>{{ r.icon }}</span>
              <span>{{ r.title }}</span>
            </div>
            <div class="step-counter">{{ currentStepNum() }}/{{ r.steps.length }}</div>
          </header>

          <div class="progress-bar" role="progressbar"
               [attr.aria-valuenow]="progressPercent()"
               aria-valuemin="0" aria-valuemax="100">
            <div class="progress-fill"
                 [style.width.%]="progressPercent()"
                 [style.background]="r.color">
            </div>
          </div>

          @if (currentStep(); as step) {
            <main class="step-content">
              @if (step.icon) {
                <div class="step-icon">{{ step.icon }}</div>
              }
              <h2 class="step-title">{{ step.title }}</h2>
              <p class="step-description">{{ step.description }}</p>

              @if (step.estimatedDurationSeconds) {
                <div class="step-time">⏱ ca. {{ formatDuration(step.estimatedDurationSeconds) }}</div>
              }

              <div class="step-actions">
                <button class="btn btn-primary btn-xl"
                        (click)="completeCurrentStep()"
                        [style.background]="r.color">
                  {{ step.checkText ?? 'Erledigt ✓' }}
                </button>

                @if (step.isOptional) {
                  <button class="btn btn-secondary" (click)="skipCurrentStep()">
                    Überspringen →
                  </button>
                }
              </div>
            </main>

            <!-- Collapsible step overview -->
            <div class="step-overview">
              <button class="overview-toggle" (click)="overviewOpen.set(!overviewOpen())"
                      [attr.aria-expanded]="overviewOpen()">
                <span>{{ overviewOpen() ? 'Schritte ausblenden ▲' : 'Alle Schritte anzeigen ▼' }}</span>
              </button>

              @if (overviewOpen()) {
                <ol class="overview-list" role="list">
                  @for (step of r.steps; track step.id; let i = $index) {
                    <li class="overview-item"
                        [class.is-done]="completedStepIds().includes(step.id)"
                        [class.is-current]="i === stepIndex()"
                        [class.is-upcoming]="i > stepIndex() && !completedStepIds().includes(step.id)">
                      <span class="overview-marker">
                        @if (completedStepIds().includes(step.id)) {
                          <span class="marker-done">✓</span>
                        } @else if (i === stepIndex()) {
                          <span class="marker-current" [style.background]="r.color">{{ i + 1 }}</span>
                        } @else {
                          <span class="marker-upcoming">{{ i + 1 }}</span>
                        }
                      </span>
                      <span class="overview-title">{{ step.title }}</span>
                      @if (step.isOptional) {
                        <span class="overview-optional">optional</span>
                      }
                    </li>
                  }
                </ol>
              }
            </div>
          }
        }
      </div>
    } @else {
      <div class="not-found">
        <p>Routine nicht gefunden.</p>
        <button class="btn btn-primary" (click)="goHome()">Zurück</button>
      </div>
    }
  `,
  styles: [`
    .routine-run {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      padding: 1rem;
      padding-bottom: 2rem;
    }

    .run-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }
    .btn-icon {
      background: var(--surface);
      border: none;
      border-radius: 50%;
      width: 2.5rem;
      height: 2.5rem;
      font-size: 1.2rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
    }
    .run-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      font-size: 1.1rem;
    }
    .step-counter {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .progress-bar {
      height: 0.5rem;
      background: var(--bg);
      border-radius: 1rem;
      overflow: hidden;
      margin-bottom: 2rem;
    }
    .progress-fill {
      height: 100%;
      border-radius: 1rem;
      transition: width 0.4s ease;
    }

    .step-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 1rem;
      padding: 1rem;
    }
    .step-icon { font-size: 3rem; }
    .step-title { font-size: 1.75rem; margin: 0; }
    .step-description {
      font-size: 1.1rem;
      color: var(--text-secondary);
      max-width: 28rem;
      line-height: 1.5;
      margin: 0;
    }
    .step-time {
      font-size: 0.85rem;
      color: var(--text-secondary);
      background: var(--surface);
      padding: 0.3rem 0.75rem;
      border-radius: 1rem;
    }

    .step-actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      width: 100%;
      max-width: 20rem;
      margin-top: 1rem;
    }

    /* Step overview */
    .step-overview {
      margin-top: auto;
      padding-top: 1rem;
      width: 100%;
      max-width: 24rem;
      align-self: center;
    }
    .overview-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      background: none;
      border: none;
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 0.5rem;
      &:hover { color: var(--text); }
    }
    .overview-list {
      list-style: none;
      padding: 0;
      margin: 0.5rem 0 0;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .overview-item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.45rem 0.75rem;
      border-radius: 0.75rem;
      background: var(--surface);
      font-size: 0.9rem;
      transition: opacity 0.2s;

      &.is-done { opacity: 0.5; }
      &.is-current {
        background: var(--primary-light);
        font-weight: 600;
      }
      &.is-upcoming { opacity: 0.7; }
    }
    .overview-marker {
      flex-shrink: 0;
      width: 1.6rem;
      height: 1.6rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
    }
    .marker-done {
      color: var(--success);
      font-size: 1rem;
    }
    .marker-current {
      color: white;
      border-radius: 50%;
      width: 1.6rem;
      height: 1.6rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
    }
    .marker-upcoming {
      color: var(--text-secondary);
      background: var(--bg);
      border-radius: 50%;
      width: 1.6rem;
      height: 1.6rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
    }
    .overview-title { flex: 1; }
    .overview-optional {
      font-size: 0.7rem;
      color: var(--text-secondary);
      background: var(--bg);
      padding: 0.1rem 0.4rem;
      border-radius: 0.5rem;
    }

    /* Celebration */
    .celebration {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 1rem;
      animation: fadeIn 0.5s ease;
    }
    .celebration-emoji { font-size: 4rem; animation: bounce 0.6s ease; }
    .celebration h1 { font-size: 2rem; margin: 0; }
    .celebration-routine { font-size: 1.1rem; color: var(--text-secondary); margin: 0; }
    .points-earned {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--primary-light);
      padding: 0.75rem 1.5rem;
      border-radius: 1.5rem;
      margin: 0.5rem 0;
      .pts-icon { font-size: 1.5rem; }
      .pts-value { font-size: 1.75rem; font-weight: 700; color: var(--primary); }
      .pts-label { font-size: 1rem; color: var(--primary); }
    }

    .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 50dvh;
      gap: 1rem;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes bounce {
      0% { transform: scale(0); }
      60% { transform: scale(1.2); }
      100% { transform: scale(1); }
    }
  `],
})
export class RoutineRunComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private routineService = inject(RoutineService);
  private rewardService = inject(RewardService);
  private audio = inject(AudioFeedbackService);

  private routineId = '';
  readonly routine = signal<Routine | undefined>(undefined);
  readonly stepIndex = signal(0);
  readonly completedStepIds = signal<string[]>([]);
  readonly isComplete = signal(false);
  readonly overviewOpen = signal(false);

  readonly currentStepNum = computed(() => this.stepIndex() + 1);
  readonly currentStep = computed(() => {
    const r = this.routine();
    return r?.steps[this.stepIndex()];
  });

  readonly completedSteps = computed(() => {
    const r = this.routine();
    if (!r) return [];
    return r.steps.filter((s) => this.completedStepIds().includes(s.id));
  });

  readonly progressPercent = computed(() => {
    const r = this.routine();
    if (!r) return 0;
    return Math.round((this.completedStepIds().length / r.steps.length) * 100);
  });

  constructor() {
    this.route.params.subscribe((params) => {
      this.routineId = params['id'];
      const r = this.routineService.getRoutineById(this.routineId);
      this.routine.set(r);
    });
  }

  completeCurrentStep(): void {
    const step = this.currentStep();
    const r = this.routine();
    if (!step || !r) return;

    this.audio.playStepComplete(this.stepIndex());
    this.completedStepIds.update((ids) => [...ids, step.id]);

    const nextIndex = this.stepIndex() + 1;
    if (nextIndex >= r.steps.length) {
      this.finishRoutine();
    } else {
      this.stepIndex.set(nextIndex);
    }
  }

  skipCurrentStep(): void {
    const r = this.routine();
    if (!r) return;

    const nextIndex = this.stepIndex() + 1;
    if (nextIndex >= r.steps.length) {
      this.finishRoutine();
    } else {
      this.stepIndex.set(nextIndex);
    }
  }

  private finishRoutine(): void {
    const r = this.routine();
    if (!r) return;

    this.isComplete.set(true);
    this.rewardService.addPoints(r.id, r.rewardPoints);
    this.audio.playRoutineComplete();
  }

  confirmAbandon(): void {
    this.router.navigate(['/']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  formatDuration(seconds: number): string {
    if (seconds < 60) return `${seconds} Sek.`;
    const mins = Math.floor(seconds / 60);
    return `${mins} Min.`;
  }
}
