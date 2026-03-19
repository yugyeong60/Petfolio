export interface CreateConsumableRequest {
  categoryId: number;
  name: string;
  purchaseCycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
  nextPurchaseDate: string; // YYYY-MM-DD
  purchaseUrl: string;
  petIds: number[];
}

export interface CreateConsumableResponse {
  consumableId: number;
}

export interface ConsumableItem {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  purchaseCycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
  nextPurchaseDate: string; // YYYY-MM-DD
  purchaseUrl: string;
}

export interface ConsumablePet {
  petId: number;
  petName: string;
}

export interface ConsumableDetailData {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  purchaseCycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
  nextPurchaseDate: string; // YYYY-MM-DD
  purchaseUrl: string;
  pets: ConsumablePet[];
}

export interface UpdateConsumableRequest {
  categoryId: number;
  name: string;
  purchaseCycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
  nextPurchaseDate: string; // YYYY-MM-DD
  purchaseUrl: string;
  petIds: number[];
}



