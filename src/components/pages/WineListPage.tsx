'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, ChevronRight, Wine } from 'lucide-react';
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

export default function WineListPage() {
  const { wines, cellars } = useWineStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const storedWines = wines.filter((w) => w.bottleStatus === '保管中');
  const totalValue = storedWines.reduce((sum, w) => sum + w.purchasePrice, 0);

  const filteredWines = searchQuery
    ? storedWines.filter(
        (w) =>
          w.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.nameJa.includes(searchQuery) ||
          w.producer.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.menuNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : storedWines;

  const winesByCellar = cellars.map((cellar) => ({
    cellar,
    wines: filteredWines.filter((w) => w.cellarId === cellar.id),
  })).filter((group) => group.wines.length > 0);

  return (
    <div>
      {/* Header */}
      <div className="px-4 pt-6 pb-2 flex items-center justify-between">
        {!showSearch ? (
          <>
            <h1 className="text-2xl font-bold">ワイン一覧</h1>
            <button
              onClick={() => setShowSearch(true)}
              className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center"
            >
              <Search size={20} color="#333" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 w-full">
            <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
              <Search size={16} color="#999" />
              <input
                autoFocus
                type="text"
                placeholder="ワイン名・生産者・メニュー番号"
                className="bg-transparent flex-1 text-sm outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              onClick={() => { setShowSearch(false); setSearchQuery(''); }}
              className="text-sm text-gray-500"
            >
              キャンセル
            </button>
          </div>
        )}
      </div>

      {/* All wines section */}
      {!searchQuery && (
        <section className="px-4 mb-6">
          <Link href="/wines/all" className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-semibold">全てのワイン</h2>
              <p className="text-sm text-gray-500">{storedWines.length}本　{totalValue.toLocaleString()} 円</p>
            </div>
            <ChevronRight size={18} color="#999" />
          </Link>

          {/* Horizontal scroll of wine thumbnails */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {storedWines.slice(0, 8).map((wine) => (
              <Link key={wine.id} href={`/wines/${wine.id}`}>
                <div className="relative flex-shrink-0 w-24 h-28 bg-gray-100 rounded-xl overflow-hidden">
                  {wine.photo ? (
                    <img src={wine.photo} alt={wine.nameEn} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: '#F5F0F0' }}>
                      <Wine size={28} color="#C0C0C0" />
                    </div>
                  )}
                  {/* Wine type indicator */}
                  <div
                    className="absolute bottom-1 left-1 w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ background: wineTypeColors[wine.type] || '#999' }}
                  >
                    <Wine size={12} color="white" />
                  </div>
                  <span className="absolute bottom-1 right-1 text-xs bg-white bg-opacity-90 rounded px-1 font-medium">
                    {wine.menuNumber}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* By cellar sections */}
      <div className="px-4">
        {searchQuery && filteredWines.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Wine size={40} className="mx-auto mb-3" />
            <p>該当するワインが見つかりません</p>
          </div>
        ) : (
          winesByCellar.map(({ cellar, wines: cellarWines }) => {
            const cellarValue = cellarWines.reduce((sum, w) => sum + w.purchasePrice, 0);
            return (
              <section key={cellar.id} className="mb-6">
                <Link href={`/cellar/${cellar.id}`} className="flex items-center justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      <h2 className="font-semibold">{cellar.name}</h2>
                    </div>
                    <p className="text-sm text-gray-500 ml-4">{cellarWines.length}本　{cellarValue.toLocaleString()} 円</p>
                  </div>
                  <ChevronRight size={18} color="#999" />
                </Link>

                {/* Horizontal scroll */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {cellarWines.slice(0, 8).map((wine) => (
                    <Link key={wine.id} href={`/wines/${wine.id}`}>
                      <div className="relative flex-shrink-0 w-24 h-28 bg-gray-100 rounded-xl overflow-hidden">
                        {wine.photo ? (
                          <img src={wine.photo} alt={wine.nameEn} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ background: '#F5F0F0' }}>
                            <Wine size={28} color="#C0C0C0" />
                          </div>
                        )}
                        <div
                          className="absolute bottom-1 left-1 w-6 h-6 rounded-full flex items-center justify-center"
                          style={{ background: wineTypeColors[wine.type] || '#999' }}
                        >
                          <Wine size={12} color="white" />
                        </div>
                        <span className="absolute bottom-1 right-1 text-xs bg-white bg-opacity-90 rounded px-1 font-medium">
                          {wine.menuNumber}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Search results as list */}
      {searchQuery && filteredWines.length > 0 && (
        <div className="px-4">
          {filteredWines.map((wine) => {
            const cellar = cellars.find((c) => c.id === wine.cellarId);
            return (
              <Link key={wine.id} href={`/wines/${wine.id}`}>
                <div className="flex items-center gap-3 py-3 border-b border-gray-100">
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
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400">{wine.producer} / {wine.appellation}</p>
                    <p className="font-semibold text-sm line-clamp-2">{wine.nameEn}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {cellar?.name} / {wine.cellarRow}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">¥{wine.sellingPrice.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">税込</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
