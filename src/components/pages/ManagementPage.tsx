'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Plus, Trash2, Eye, ChevronRight, Wine, Download } from 'lucide-react';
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

export default function ManagementPage() {
  const { wines, menus, cellars, addMenu, deleteMenu } = useWineStore();
  const [activeTab, setActiveTab] = useState<'menu' | 'settings'>('menu');
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [menuTitle, setMenuTitle] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [selectedWineIds, setSelectedWineIds] = useState<string[]>([]);
  const [showMenuPreview, setShowMenuPreview] = useState<string | null>(null);

  const storedWines = wines.filter((w) => w.bottleStatus === '保管中' && w.menuPublishStatus === '公開');

  const winesByType = Object.entries(
    storedWines.reduce((acc, wine) => {
      if (!acc[wine.type]) acc[wine.type] = [];
      acc[wine.type].push(wine);
      return acc;
    }, {} as Record<string, typeof storedWines>)
  );

  const handleCreateMenu = () => {
    if (!menuTitle || selectedWineIds.length === 0) return;

    const groupedByType = selectedWineIds.reduce((acc, id) => {
      const wine = wines.find((w) => w.id === id);
      if (!wine) return acc;
      if (!acc[wine.type]) acc[wine.type] = [];
      acc[wine.type].push(id);
      return acc;
    }, {} as Record<string, string[]>);

    const sections = Object.entries(groupedByType).map(([type, wineIds], idx) => ({
      id: `section-${idx}`,
      title: `${type}ワイン`,
      wineIds,
      order: idx + 1,
    }));

    addMenu({
      title: menuTitle,
      restaurantName,
      sections,
    });

    setMenuTitle('');
    setRestaurantName('');
    setSelectedWineIds([]);
    setShowCreateMenu(false);
  };

  const previewMenu = menus.find((m) => m.id === showMenuPreview);

  return (
    <div className="px-4 pt-6 pb-20">
      <h1 className="text-2xl font-bold mb-6">管理</h1>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {[
          { key: 'menu', label: 'ワインメニュー' },
          { key: 'settings', label: '設定' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as 'menu' | 'settings')}
            className="px-4 py-2 text-sm font-medium border-b-2 transition-colors"
            style={{
              borderColor: activeTab === key ? '#8B1A1A' : 'transparent',
              color: activeTab === key ? '#8B1A1A' : '#999',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'menu' && (
        <>
          {/* Create menu button */}
          <button
            onClick={() => setShowCreateMenu(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-gray-300 text-gray-500 mb-6 hover:border-red-800 hover:text-red-800 transition-colors"
          >
            <Plus size={20} />
            <span className="font-medium">新しいメニューを作成</span>
          </button>

          {/* Create menu form */}
          {showCreateMenu && (
            <div className="mb-6 p-4 border border-gray-200 rounded-2xl">
              <h3 className="font-bold mb-4">メニュー作成</h3>
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  placeholder="メニュータイトル *"
                  value={menuTitle}
                  onChange={(e) => setMenuTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200"
                />
                <input
                  type="text"
                  placeholder="レストラン名"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200"
                />
              </div>

              <p className="text-sm font-semibold mb-3">ワインを選択 ({selectedWineIds.length}本選択中)</p>

              {winesByType.map(([type, typeWines]) => (
                <div key={type} className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ background: wineTypeColors[type as WineType] || '#999' }}
                    ></span>
                    <span className="text-sm font-medium">{type}</span>
                  </div>
                  <div className="space-y-1">
                    {typeWines.map((wine) => (
                      <label key={wine.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedWineIds.includes(wine.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedWineIds([...selectedWineIds, wine.id]);
                            } else {
                              setSelectedWineIds(selectedWineIds.filter((id) => id !== wine.id));
                            }
                          }}
                          className="w-4 h-4 accent-red-800"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{wine.nameEn}</p>
                          <p className="text-xs text-gray-400">{wine.menuNumber} · ¥{wine.sellingPrice.toLocaleString()}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setShowCreateMenu(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-medium"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleCreateMenu}
                  disabled={!menuTitle || selectedWineIds.length === 0}
                  className="flex-1 py-2.5 rounded-full text-white text-sm font-medium disabled:opacity-50"
                  style={{ background: '#8B1A1A' }}
                >
                  作成する
                </button>
              </div>
            </div>
          )}

          {/* Existing menus */}
          <h2 className="font-semibold mb-3">作成済みメニュー</h2>
          {menus.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FileText size={40} className="mx-auto mb-3" />
              <p className="text-sm">まだメニューがありません</p>
            </div>
          ) : (
            <div className="space-y-3">
              {menus.map((menu) => {
                const totalWines = menu.sections.reduce((sum, s) => sum + s.wineIds.length, 0);
                return (
                  <div key={menu.id} className="border border-gray-200 rounded-2xl overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold">{menu.title}</h3>
                          {menu.restaurantName && (
                            <p className="text-xs text-gray-500">{menu.restaurantName}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteMenu(menu.id)}
                          className="p-1.5 rounded-full bg-gray-100"
                        >
                          <Trash2 size={14} color="#E84040" />
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <span>{totalWines}本</span>
                        <span>{menu.sections.length}セクション</span>
                        <span>{new Date(menu.updatedAt).toLocaleDateString('ja-JP')}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowMenuPreview(menu.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full border border-gray-300 text-sm font-medium"
                        >
                          <Eye size={14} />
                          プレビュー
                        </button>
                        <button
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-white text-sm font-medium"
                          style={{ background: '#8B1A1A' }}
                          onClick={() => {
                            // Generate printable menu
                            setShowMenuPreview(menu.id);
                          }}
                        >
                          <Download size={14} />
                          エクスポート
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-4">
          {[
            { label: 'レストラン情報', desc: '店舗名・連絡先を設定' },
            { label: 'メニューデザイン', desc: 'フォント・レイアウトをカスタマイズ' },
            { label: '税率設定', desc: '現在: 10%' },
            { label: 'CSVエクスポート', desc: '在庫データをダウンロード' },
            { label: 'バックアップ', desc: 'データをバックアップ' },
          ].map(({ label, desc }) => (
            <button key={label} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <div className="text-left">
                <p className="font-medium text-sm">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
              <ChevronRight size={16} color="#999" />
            </button>
          ))}
        </div>
      )}

      {/* Menu Preview Modal */}
      {showMenuPreview && previewMenu && (
        <div className="fixed inset-0 bg-black/60 z-50 overflow-y-auto" onClick={() => setShowMenuPreview(null)}>
          <div
            className="bg-white m-4 rounded-3xl overflow-hidden max-w-[400px] mx-auto mt-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Menu header */}
            <div className="p-6 text-center border-b border-gray-100" style={{ background: '#6B1A1A' }}>
              {previewMenu.restaurantName && (
                <p className="text-white/70 text-sm mb-1">{previewMenu.restaurantName}</p>
              )}
              <h2 className="text-white text-xl font-bold">{previewMenu.title}</h2>
            </div>

            {/* Sections */}
            <div className="p-4">
              {previewMenu.sections
                .sort((a, b) => a.order - b.order)
                .map((section) => (
                  <div key={section.id} className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-px flex-1 bg-gray-200"></div>
                      <h3 className="text-sm font-bold text-gray-600 px-2">{section.title}</h3>
                      <div className="h-px flex-1 bg-gray-200"></div>
                    </div>
                    <div className="space-y-3">
                      {section.wineIds.map((wineId) => {
                        const wine = wines.find((w) => w.id === wineId);
                        if (!wine) return null;
                        return (
                          <div key={wineId} className="flex items-start justify-between">
                            <div className="flex-1 pr-3">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-xs font-medium text-gray-400">{wine.menuNumber}</span>
                                <span className="text-xs text-gray-400">·</span>
                                <span className="text-xs text-gray-400">{wine.vintage || 'NV'}</span>
                              </div>
                              <p className="text-sm font-semibold leading-tight">{wine.nameEn}</p>
                              <p className="text-xs text-gray-500 mt-0.5">{wine.producer} / {wine.appellation}</p>
                              {wine.grape && (
                                <p className="text-xs text-gray-400 mt-0.5">{wine.grape}</p>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="font-bold text-sm">¥{wine.sellingPrice.toLocaleString()}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>

            <div className="p-4 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">価格はすべて税込です</p>
            </div>

            <div className="p-4 flex gap-3">
              <button
                onClick={() => setShowMenuPreview(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-medium"
              >
                閉じる
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-full text-white text-sm font-medium"
                style={{ background: '#8B1A1A' }}
              >
                印刷
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
