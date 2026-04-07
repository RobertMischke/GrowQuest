export interface StoreItem {
  id: string;
  title: string;
  description: string;
  costPoints: number;
  icon: string;
  isAvailable: boolean;
  category: string;
}

export interface PurchasedItem {
  storeItemId: string;
  purchasedAt: string;
  redeemed: boolean;
}
