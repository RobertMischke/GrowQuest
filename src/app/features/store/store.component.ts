import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { RewardService, AudioFeedbackService } from '../../core/services';
import { StoreItem } from '../../core/models';

@Component({
  selector: 'app-store',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="store-page">
      <header class="page-header">
        <h1>Store 🏪</h1>
        <div class="points-display">
          <span class="pts-icon">⭐</span>
          <span class="pts-value">{{ rewardService.currentPoints() }}</span>
          <span>Punkte</span>
        </div>
      </header>

      <section class="section" aria-label="Belohnungen">
        <h3 class="section-title">Belohnungen</h3>
        <div class="store-grid">
          @for (item of rewardService.availableStoreItems(); track item.id) {
            <div class="store-card card"
                 [class.affordable]="canAfford(item)"
                 [class.too-expensive]="!canAfford(item)">
              <span class="item-icon">{{ item.icon }}</span>
              <h3 class="item-title">{{ item.title }}</h3>
              <p class="item-desc">{{ item.description }}</p>
              <div class="item-footer">
                <span class="item-cost">
                  <span>⭐</span> {{ item.costPoints }}
                </span>
                <button class="btn btn-primary btn-sm"
                        [disabled]="!canAfford(item)"
                        (click)="purchase(item)">
                  Einlösen
                </button>
              </div>
            </div>
          }
        </div>
      </section>

      @if (rewardService.purchasedItems().length) {
        <section class="section" aria-label="Eingelöste Belohnungen">
          <h3 class="section-title">Eingelöst</h3>
          <div class="purchased-list">
            @for (purchase of rewardService.purchasedItems(); track purchase.purchasedAt) {
              <div class="purchased-card card-sm">
                <span class="purchased-icon">{{ getItemIcon(purchase.storeItemId) }}</span>
                <div class="purchased-info">
                  <span class="purchased-title">{{ getItemTitle(purchase.storeItemId) }}</span>
                  <span class="purchased-date">{{ formatDate(purchase.purchasedAt) }}</span>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <!-- Purchase confirmation overlay -->
      @if (showConfirmation()) {
        <div class="overlay" (click)="showConfirmation.set(false)"
             role="dialog" aria-label="Kauf bestätigt">
          <div class="confirm-modal" (click)="$event.stopPropagation()">
            <div class="confirm-emoji">🎊</div>
            <h2>Eingelöst!</h2>
            <p>{{ lastPurchasedItem()?.title }}</p>
            <button class="btn btn-primary" (click)="showConfirmation.set(false)">Super!</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .store-page { padding: 1rem; padding-bottom: 5rem; }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      h1 { font-size: 1.5rem; margin: 0; }
    }
    .points-display {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 600;
      .pts-icon { font-size: 1.25rem; }
      .pts-value { font-size: 1.25rem; color: var(--primary); }
    }

    .section { margin-bottom: 1.5rem; }
    .section-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin: 0 0 0.75rem;
    }

    .store-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
      gap: 0.75rem;
    }

    .store-card {
      padding: 1rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      transition: transform 0.15s;
      &.affordable:hover { transform: translateY(-2px); }
      &.too-expensive { opacity: 0.5; }
    }
    .item-icon { font-size: 2.25rem; }
    .item-title { font-size: 0.95rem; margin: 0; }
    .item-desc { font-size: 0.75rem; color: var(--text-secondary); margin: 0; }
    .item-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 0.5rem;
    }
    .item-cost { font-weight: 600; font-size: 0.9rem; }

    .purchased-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .purchased-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 0.75rem;
    }
    .purchased-icon { font-size: 1.25rem; }
    .purchased-info { display: flex; flex-direction: column; }
    .purchased-title { font-weight: 600; font-size: 0.9rem; }
    .purchased-date { font-size: 0.75rem; color: var(--text-secondary); }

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
      padding: 2rem;
      text-align: center;
      max-width: 20rem;
      animation: fadeIn 0.3s ease;
      .confirm-emoji { font-size: 3rem; }
      h2 { margin: 0.5rem 0; }
      p { color: var(--text-secondary); margin: 0 0 1rem; }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }
  `],
})
export class StoreComponent {
  readonly rewardService = inject(RewardService);
  private audio = inject(AudioFeedbackService);

  readonly showConfirmation = signal(false);
  readonly lastPurchasedItem = signal<StoreItem | null>(null);

  canAfford(item: StoreItem): boolean {
    return this.rewardService.currentPoints() >= item.costPoints;
  }

  purchase(item: StoreItem): void {
    if (this.rewardService.purchaseItem(item.id)) {
      this.audio.playPurchase();
      this.lastPurchasedItem.set(item);
      this.showConfirmation.set(true);
    }
  }

  getItemTitle(id: string): string {
    return this.rewardService.storeItems().find((i) => i.id === id)?.title ?? id;
  }

  getItemIcon(id: string): string {
    return this.rewardService.storeItems().find((i) => i.id === id)?.icon ?? '🎁';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('de-DE', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
