import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import {
  StorageService,
  RoutineService,
  RewardService,
  ScheduleService,
  AudioFeedbackService,
} from '../../core/services';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="settings-page">
      <header class="page-header">
        <h1>Einstellungen ⚙️</h1>
      </header>

      <section class="settings-section card">
        <h3>Sound</h3>
        <div class="setting-row">
          <span>Töne aktiviert</span>
          <button class="toggle-btn"
                  [class.active]="audio.soundEnabled()"
                  (click)="audio.toggleSound()"
                  [attr.aria-pressed]="audio.soundEnabled()"
                  role="switch">
            {{ audio.soundEnabled() ? '🔊 An' : '🔇 Aus' }}
          </button>
        </div>
      </section>

      <section class="settings-section card">
        <h3>Daten</h3>

        <div class="setting-row">
          <span>Daten exportieren</span>
          <button class="btn btn-secondary btn-sm" (click)="exportData()">
            Exportieren 📤
          </button>
        </div>

        <div class="setting-row">
          <span>Daten importieren</span>
          <label class="btn btn-secondary btn-sm import-label">
            Importieren 📥
            <input type="file" accept=".json" (change)="importData($event)" class="file-input">
          </label>
        </div>

        <div class="setting-row">
          <span>Demo-Daten laden</span>
          <button class="btn btn-secondary btn-sm" (click)="loadDemoData()">
            Demo laden 🔄
          </button>
        </div>

        <div class="setting-row danger">
          <span>Alle Daten löschen</span>
          <button class="btn btn-danger btn-sm" (click)="confirmReset()">
            Zurücksetzen 🗑️
          </button>
        </div>
      </section>

      @if (statusMessage()) {
        <div class="status-toast" [class.error]="isError()" role="status">
          {{ statusMessage() }}
        </div>
      }

      @if (showResetConfirm()) {
        <div class="overlay" (click)="showResetConfirm.set(false)"
             role="dialog" aria-label="Zurücksetzen bestätigen">
          <div class="confirm-modal" (click)="$event.stopPropagation()">
            <h2>Wirklich zurücksetzen?</h2>
            <p>Alle Daten werden gelöscht. Das kann nicht rückgängig gemacht werden.</p>
            <div class="modal-actions">
              <button class="btn btn-secondary" (click)="showResetConfirm.set(false)">Abbrechen</button>
              <button class="btn btn-danger" (click)="resetAll()">Ja, löschen</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .settings-page { padding: 1rem; padding-bottom: 5rem; }
    .page-header {
      margin-bottom: 1.5rem;
      h1 { font-size: 1.5rem; margin: 0; }
    }

    .settings-section {
      padding: 1rem;
      margin-bottom: 1rem;
      h3 { margin: 0 0 0.75rem; font-size: 1rem; color: var(--text-secondary); }
    }

    .setting-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.6rem 0;
      border-bottom: 1px solid var(--border);
      font-size: 0.95rem;
      &:last-child { border-bottom: none; }
      &.danger span { color: var(--danger); }
    }

    .toggle-btn {
      background: var(--bg);
      border: 2px solid var(--border);
      border-radius: 1.5rem;
      padding: 0.4rem 1rem;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s;
      &.active {
        background: var(--primary-light);
        border-color: var(--primary);
        color: var(--primary);
      }
    }

    .file-input { display: none; }
    .import-label { cursor: pointer; }

    .status-toast {
      position: fixed;
      bottom: 5rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--success);
      color: white;
      padding: 0.6rem 1.25rem;
      border-radius: 1rem;
      font-size: 0.9rem;
      font-weight: 600;
      z-index: 50;
      animation: fadeIn 0.3s ease;
      &.error { background: var(--danger); }
    }

    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      padding: 1rem;
    }
    .confirm-modal {
      background: var(--surface);
      border-radius: 1.5rem;
      padding: 1.5rem;
      max-width: 20rem;
      text-align: center;
      h2 { margin: 0 0 0.5rem; font-size: 1.15rem; }
      p { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 1rem; }
    }
    .modal-actions { display: flex; gap: 0.75rem; justify-content: center; }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `],
})
export class SettingsComponent {
  private storage = inject(StorageService);
  private routineService = inject(RoutineService);
  private rewardService = inject(RewardService);
  private scheduleService = inject(ScheduleService);
  readonly audio = inject(AudioFeedbackService);

  readonly showResetConfirm = signal(false);
  readonly statusMessage = signal('');
  readonly isError = signal(false);

  exportData(): void {
    const json = this.storage.exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `growquest-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.showStatus('Export erfolgreich! ✅');
  }

  importData(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      if (this.storage.importAll(text)) {
        this.showStatus('Import erfolgreich! Seite wird neu geladen… ✅');
        setTimeout(() => location.reload(), 1500);
      } else {
        this.showStatus('Import fehlgeschlagen. Ungültige Datei.', true);
      }
    };
    reader.readAsText(file);
    input.value = '';
  }

  async loadDemoData(): Promise<void> {
    await this.routineService.resetToDemo();
    await this.rewardService.resetStoreToDemo();
    await this.scheduleService.resetToDemo();
    this.showStatus('Demo-Daten geladen! ✅');
  }

  confirmReset(): void {
    this.showResetConfirm.set(true);
  }

  resetAll(): void {
    this.storage.clearAll();
    this.rewardService.resetProgress();
    this.showResetConfirm.set(false);
    this.showStatus('Alle Daten gelöscht. Seite wird neu geladen…');
    setTimeout(() => location.reload(), 1500);
  }

  private showStatus(msg: string, error = false): void {
    this.statusMessage.set(msg);
    this.isError.set(error);
    setTimeout(() => this.statusMessage.set(''), 3000);
  }
}
