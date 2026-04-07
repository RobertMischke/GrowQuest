import { Injectable, inject, signal, computed } from '@angular/core';
import { UserProgress, CompletedRoutine, PurchasedItem, StoreItem } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class RewardService {
  private storage = inject(StorageService);

  readonly progress = signal<UserProgress>({
    currentPoints: 0,
    completedRoutines: [],
    purchasedItems: [],
  });

  readonly storeItems = signal<StoreItem[]>([]);

  readonly currentPoints = computed(() => this.progress().currentPoints);
  readonly completedRoutines = computed(() => this.progress().completedRoutines);
  readonly purchasedItems = computed(() => this.progress().purchasedItems);

  readonly availableStoreItems = computed(() =>
    this.storeItems().filter((item) => item.isAvailable)
  );

  constructor() {
    this.loadProgress();
    this.loadStoreItems();
  }

  private loadProgress(): void {
    const saved = this.storage.load<UserProgress>(this.storage.keys.progress);
    if (saved) {
      this.progress.set(saved);
    }
  }

  private async loadStoreItems(): Promise<void> {
    const saved = this.storage.load<StoreItem[]>(this.storage.keys.storeItems);
    if (saved?.length) {
      this.storeItems.set(saved);
    } else {
      try {
        const response = await fetch('assets/data/store-items.json');
        const data = (await response.json()) as StoreItem[];
        this.storeItems.set(data);
        this.storage.save(this.storage.keys.storeItems, data);
      } catch {
        console.error('Failed to load store items');
      }
    }
  }

  addPoints(routineId: string, points: number): void {
    const current = this.progress();
    const completed: CompletedRoutine = {
      routineId,
      completedAt: new Date().toISOString(),
      pointsEarned: points,
    };

    const updated: UserProgress = {
      ...current,
      currentPoints: current.currentPoints + points,
      completedRoutines: [...current.completedRoutines, completed],
    };

    this.progress.set(updated);
    this.saveProgress();
  }

  purchaseItem(storeItemId: string): boolean {
    const item = this.storeItems().find((i) => i.id === storeItemId);
    if (!item || !item.isAvailable) return false;

    const current = this.progress();
    if (current.currentPoints < item.costPoints) return false;

    const purchase: PurchasedItem = {
      storeItemId,
      purchasedAt: new Date().toISOString(),
      redeemed: false,
    };

    const updated: UserProgress = {
      ...current,
      currentPoints: current.currentPoints - item.costPoints,
      purchasedItems: [...current.purchasedItems, purchase],
    };

    this.progress.set(updated);
    this.saveProgress();
    return true;
  }

  isRoutineCompletedToday(routineId: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    return this.completedRoutines().some(
      (r) => r.routineId === routineId && r.completedAt.startsWith(today)
    );
  }

  getTodayCompletedRoutineIds(): string[] {
    const today = new Date().toISOString().split('T')[0];
    return this.completedRoutines()
      .filter((r) => r.completedAt.startsWith(today))
      .map((r) => r.routineId);
  }

  private saveProgress(): void {
    this.storage.save(this.storage.keys.progress, this.progress());
  }

  resetProgress(): void {
    const fresh: UserProgress = {
      currentPoints: 0,
      completedRoutines: [],
      purchasedItems: [],
    };
    this.progress.set(fresh);
    this.saveProgress();
  }

  async resetStoreToDemo(): Promise<void> {
    this.storage.remove(this.storage.keys.storeItems);
    await this.loadStoreItems();
  }
}
