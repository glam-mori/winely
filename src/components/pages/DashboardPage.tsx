'use client';

import { useState } from 'react';
import { useWineStore } from '@/store/wineStore';
import { WineType } from '@/types/wine';

const wineTypes: { type: WineType; cardClass: string }[] = [
  { type: '赤', cardClass: 'wine-card-red' },
  { type: '白', cardClass: 'wine-card-white' },
  { type: 'ロゼ', cardClass: 'wine-card-rose' },
  { type: 'スパークリング', cardClass: 'wine-card-sparkling' },
  { type: 'オレンジ', cardClass: 'wine-card-orange' },
  { type: '甘口', cardClass: 'wine-card-sweet' },
  { type: '酒精強化', cardClass: 'wine-card-fortified' },
  { type: 'その他', cardClass: 'wine-card-other' },
];

const salesPeriods = ['今月', '過去7日間', '過去30日間', '過去90日間'];

export default function DashboardPage() {
  const { wines, cellars } = useWineStore();
  const [salesPeriod, setSalesPeriod] = useState('今月');

  const storedWines = wines.filter((w) => w.bottleStatus === '保管中');
  const soldWines = wines.filter((w) => w.bottleStatus === '販売済み');
  const totalCapacity = cellars.reduce((sum, c) => sum + c.capacity, 0);
  const remainingCapacity = totalCapacity - storedWines.length;
  const totalInventoryValue = storedWines.reduce((sum, w) => sum + w.purchasePrice, 0);

  const winesByType = wineTypes.map(({ type, cardClass }) => {
    const count = storedWines.filter((w) => w.type === type).length;
    const pct = storedWines.length > 0 ? Math.round((count / storedWines.length) * 100) : 0;
    return { type, count, pct, cardClass };
  });

  // Sales stats mock
  const salesRevenue = soldWines.reduce((sum, w) => sum + w.sellingPrice, 0);

  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold mb-6">データ</h1>

      {/* Inventory Status */}
      <section className="mb-6">
        <h2 className="text-base font-semibold mb-3">在庫状況</h2>
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-3xl font-bold">{storedWines.length}</span>
            <span className="text-sm ml-1">本</span>
          </div>
          <span className="text-sm text-gray-500">
            あと{remainingCapacity}本保管ができます
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {winesByType.map(({ type, count, pct, cardClass }) => (
            <div
              key={type}
              className={`${cardClass} rounded-xl p-4 text-white`}
            >
              <p className="text-sm mb-2">{type}</p>
              <p className="text-xl font-bold">
                {count}本<span className="text-sm font-normal ml-1">（{pct}%）</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Inventory Value */}
      <section className="mb-6 p-4 bg-gray-50 rounded-xl">
        <h2 className="text-sm text-gray-500 mb-1">在庫評価額（仕入れ価格合計）</h2>
        <p className="text-2xl font-bold">¥{totalInventoryValue.toLocaleString()}</p>
      </section>

      {/* Sales Stats */}
      <section className="mb-6">
        <h2 className="text-base font-semibold mb-3">販売統計</h2>
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {salesPeriods.map((period) => (
            <button
              key={period}
              onClick={() => setSalesPeriod(period)}
              className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-colors"
              style={{
                background: salesPeriod === period ? 'white' : 'white',
                borderColor: salesPeriod === period ? '#8B1A1A' : '#E5E5E5',
                color: salesPeriod === period ? '#8B1A1A' : '#666',
              }}
            >
              {period}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">販売本数</p>
            <p className="text-2xl font-bold">{soldWines.length}<span className="text-sm font-normal ml-1">本</span></p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">販売金額</p>
            <p className="text-xl font-bold">¥{salesRevenue.toLocaleString()}</p>
          </div>
        </div>
      </section>

      {/* Cellar Summary */}
      <section className="mb-6">
        <h2 className="text-base font-semibold mb-3">セラー別在庫</h2>
        <div className="space-y-3">
          {cellars.map((cellar) => {
            const cellarWines = storedWines.filter((w) => w.cellarId === cellar.id);
            const cellarValue = cellarWines.reduce((sum, w) => sum + w.purchasePrice, 0);
            return (
              <div key={cellar.id} className="p-4 border border-gray-200 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span className="font-medium">{cellar.name}</span>
                  </div>
                  <span className="text-sm text-gray-500">{cellarWines.length}本</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>容量: {cellar.capacity}本</span>
                  <span>¥{cellarValue.toLocaleString()}</span>
                </div>
                {/* Progress bar */}
                <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min((cellarWines.length / cellar.capacity) * 100, 100)}%`,
                      background: '#8B1A1A',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
