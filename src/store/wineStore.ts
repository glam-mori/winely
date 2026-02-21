'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Wine, Cellar, WineMenu, BottleStatus, PublishStatus } from '@/types/wine';
import { mockWines, mockCellars, mockMenus } from '@/lib/mockData';

interface WineStore {
  wines: Wine[];
  cellars: Cellar[];
  menus: WineMenu[];

  // Wine actions
  addWine: (wine: Omit<Wine, 'id' | 'registeredAt'>) => void;
  updateWine: (id: string, updates: Partial<Wine>) => void;
  deleteWine: (id: string) => void;
  markAsSold: (id: string) => void;
  updateBottleStatus: (id: string, status: BottleStatus) => void;
  updatePublishStatus: (id: string, field: 'listPublishStatus' | 'cellarPublishStatus' | 'menuPublishStatus', status: PublishStatus) => void;

  // Cellar actions
  addCellar: (cellar: Omit<Cellar, 'id' | 'createdAt'>) => void;
  updateCellar: (id: string, updates: Partial<Cellar>) => void;
  deleteCellar: (id: string) => void;

  // Menu actions
  addMenu: (menu: Omit<WineMenu, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMenu: (id: string, updates: Partial<WineMenu>) => void;
  deleteMenu: (id: string) => void;

  // Computed helpers
  getWinesByType: () => Record<string, Wine[]>;
  getWinesByCellar: (cellarId: string) => Wine[];
  getStoredWines: () => Wine[];
  getSoldWines: () => Wine[];
  getTotalInventoryValue: () => number;
  generateMenuNumber: () => string;
}

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useWineStore = create<WineStore>()(
  persist(
    (set, get) => ({
      wines: mockWines,
      cellars: mockCellars,
      menus: mockMenus,

      addWine: (wine) =>
        set((state) => ({
          wines: [
            ...state.wines,
            {
              ...wine,
              id: generateId(),
              registeredAt: new Date().toISOString(),
            },
          ],
        })),

      updateWine: (id, updates) =>
        set((state) => ({
          wines: state.wines.map((w) => (w.id === id ? { ...w, ...updates } : w)),
        })),

      deleteWine: (id) =>
        set((state) => ({
          wines: state.wines.filter((w) => w.id !== id),
        })),

      markAsSold: (id) =>
        set((state) => ({
          wines: state.wines.map((w) =>
            w.id === id
              ? {
                  ...w,
                  bottleStatus: '販売済み' as BottleStatus,
                  soldAt: new Date().toISOString(),
                  listPublishStatus: '非公開' as PublishStatus,
                  cellarPublishStatus: '非公開' as PublishStatus,
                  menuPublishStatus: '非公開' as PublishStatus,
                }
              : w
          ),
        })),

      updateBottleStatus: (id, status) =>
        set((state) => ({
          wines: state.wines.map((w) => (w.id === id ? { ...w, bottleStatus: status } : w)),
        })),

      updatePublishStatus: (id, field, status) =>
        set((state) => ({
          wines: state.wines.map((w) => (w.id === id ? { ...w, [field]: status } : w)),
        })),

      addCellar: (cellar) =>
        set((state) => ({
          cellars: [
            ...state.cellars,
            {
              ...cellar,
              id: generateId(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateCellar: (id, updates) =>
        set((state) => ({
          cellars: state.cellars.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCellar: (id) =>
        set((state) => ({
          cellars: state.cellars.filter((c) => c.id !== id),
        })),

      addMenu: (menu) =>
        set((state) => ({
          menus: [
            ...state.menus,
            {
              ...menu,
              id: generateId(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      updateMenu: (id, updates) =>
        set((state) => ({
          menus: state.menus.map((m) =>
            m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
          ),
        })),

      deleteMenu: (id) =>
        set((state) => ({
          menus: state.menus.filter((m) => m.id !== id),
        })),

      getWinesByType: () => {
        const wines = get().wines.filter((w) => w.bottleStatus === '保管中');
        return wines.reduce(
          (acc, wine) => {
            if (!acc[wine.type]) acc[wine.type] = [];
            acc[wine.type].push(wine);
            return acc;
          },
          {} as Record<string, Wine[]>
        );
      },

      getWinesByCellar: (cellarId) =>
        get().wines.filter((w) => w.cellarId === cellarId && w.bottleStatus === '保管中'),

      getStoredWines: () => get().wines.filter((w) => w.bottleStatus === '保管中'),

      getSoldWines: () => get().wines.filter((w) => w.bottleStatus === '販売済み'),

      getTotalInventoryValue: () =>
        get()
          .wines.filter((w) => w.bottleStatus === '保管中')
          .reduce((sum, w) => sum + w.purchasePrice, 0),

      generateMenuNumber: () => {
        const wines = get().wines;
        const nums = wines
          .map((w) => parseInt(w.menuNumber.replace(/\D/g, ''), 10))
          .filter((n) => !isNaN(n));
        const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
        return `GG${String(maxNum + 1).padStart(3, '0')}`;
      },
    }),
    {
      name: 'winely-storage',
    }
  )
);
