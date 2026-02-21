export type WineType =
  | '赤'
  | '白'
  | 'ロゼ'
  | 'スパークリング'
  | 'オレンジ'
  | '甘口'
  | '酒精強化'
  | 'その他';

export type BottleStatus = '保管中' | '販売済み' | '飲用済み' | '紛失';
export type PublishStatus = '公開' | '非公開';

export interface Cellar {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  location?: string;
  isPublic: boolean;
  createdAt: string;
}

export interface Wine {
  id: string;
  menuNumber: string;
  retrievalCode: string;
  nameEn: string;
  nameJa: string;
  producer: string;
  appellation: string;
  vintage: number | null;
  country: string;
  region: string;
  type: WineType;
  grape?: string;
  description?: string;
  purchasePrice: number;
  sellingPrice: number;
  bottleStatus: BottleStatus;
  listPublishStatus: PublishStatus;
  cellarPublishStatus: PublishStatus;
  menuPublishStatus: PublishStatus;
  cellarId: string;
  cellarRow?: string;
  cellarPosition?: string;
  photo?: string;
  registeredAt: string;
  soldAt?: string;
  notes?: string;
}

export interface Sale {
  id: string;
  wineId: string;
  soldAt: string;
  sellingPrice: number;
}

export interface MenuSection {
  id: string;
  title: string;
  wineIds: string[];
  order: number;
}

export interface WineMenu {
  id: string;
  title: string;
  restaurantName: string;
  sections: MenuSection[];
  createdAt: string;
  updatedAt: string;
}
