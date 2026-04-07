import { CompletedRoutine } from './routine.model';
import { PurchasedItem } from './store.model';

export interface UserProgress {
  currentPoints: number;
  completedRoutines: CompletedRoutine[];
  purchasedItems: PurchasedItem[];
}
