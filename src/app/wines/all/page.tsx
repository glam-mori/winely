'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Wine } from 'lucide-react';
import { useWineStore } from '@/store/wineStore';
import { WineType } from '@/types/wine';

const wineTypeColors: Record<WineType, string> = {
  '赤': '#A0284A',
  '白': '#C8A000',
  'ロゼ': '#E88090',
  'スパークリング': '#5B8DB8',
  'オレンジ': '#E87040',
  '甘口': '#C460C0',
  '酒精強化': '#4CAF7A',
  'その他': '#9E9E9E',
};

const sortOptions = ['登録日時順', '名前順', '価格順', '産地順'];

export default function WineAllList() {
  const { wines, cellars } = useWineStore();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('登録日時順');

  const storedWines = wines.filter((w) => w.bottleStatus === '保管中');
  const totalValue = storedWines.reduce((sum, w) => sum + w.purchasePrice, 0);

  const filtered = storedWines
    .filter((w) =>
      !search ||
      w.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      w.nameJa?.includes(search) ||
      w.producer.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === '名前順') return a.nameEn.localeCompare(b.nameEn);
      if (sortBy === '価格順') return b.sellingPrice - a.sellingPrice;
      if (sortBy === '産地順') return a.appellation.localeCompare(b.appellation);
      return new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime();
    });

  return (
    <div className="app-container">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <button onClick={() => history.back()} className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold">ワイン一覧詳細</h1>
        <button className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">
          <Search size={20} />
        </button>
      </div>

      {/* Summary */}
      <div className="px-4 py-3 border-b border-gray-100">
        <h2 className="font-bold text-lg mb-1">全てのワイン</h2>
        <p className="text-sm text-gray-500 text-right">
          購入金額合計: {totalValue.toLocaleString()}円 {storedWines.length}本
        </p>
      </div>

      {/* Search */}
      <div className="px-4 py-2">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2">
          <Search size={14} color="#999" />
          <input
            type="text"
            placeholder="ワイン名・生産者で検索"
            className="bg-transparent flex-1 text-sm outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Sort */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto">
        {sortOptions.map((opt) => (
          <button
            key={opt}
            onClick={() => setSortBy(opt)}
            className="px-3 py-1 rounded-full text-xs whitespace-nowrap border"
            style={{
              borderColor: sortBy === opt ? '#8B1A1A' : '#E5E5E5',
              color: sortBy === opt ? '#8B1A1A' : '#666',
              background: 'white',
            }}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Wine list */}
      <div className="px-4 pb-20">
        {filtered.map((wine) => {
          const cellar = cellars.find((c) => c.id === wine.cellarId);
          return (
            <Link key={wine.id} href={`/wines/${wine.id}`}>
              <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                {/* Photo */}
                <div className="relative flex-shrink-0 w-16 h-20 bg-gray-100 rounded-lg overflow-hidden">
                  {wine.photo ? (
                    <img src={wine.photo} alt={wine.nameEn} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Wine size={20} color="#C0C0C0" />
                    </div>
                  )}
                  <div
                    className="absolute bottom-0.5 left-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: wineTypeColors[wine.type] || '#999' }}
                  >
                    <Wine size={10} color="white" />
                  </div>
                  <span className="absolute bottom-0.5 right-0 text-xs bg-white/90 rounded px-0.5 font-medium text-[10px]">
                    {wine.menuNumber}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-0.5">{wine.producer} / {wine.appellation}</p>
                  <p className="font-semibold text-sm line-clamp-2">{wine.nameEn}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {cellar?.name} / {wine.cellarRow}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-medium text-sm">¥{wine.sellingPrice.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">税込</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
