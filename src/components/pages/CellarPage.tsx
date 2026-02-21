'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Wine, ChevronRight, Trash2, Edit2 } from 'lucide-react';
import { useWineStore } from '@/store/wineStore';

export default function CellarPage() {
  const { cellars, wines, addCellar, updateCellar, deleteCellar } = useWineStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editCellarId, setEditCellarId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', capacity: '', location: '' });

  const storedWines = wines.filter((w) => w.bottleStatus === '保管中');

  const handleAddCellar = () => {
    if (!form.name || !form.capacity) return;
    addCellar({
      name: form.name,
      description: form.description,
      capacity: parseInt(form.capacity),
      location: form.location,
      isPublic: true,
    });
    setForm({ name: '', description: '', capacity: '', location: '' });
    setShowAddForm(false);
  };

  const handleEditCellar = (cellarId: string) => {
    const cellar = cellars.find((c) => c.id === cellarId);
    if (!cellar) return;
    updateCellar(cellarId, {
      name: form.name || cellar.name,
      description: form.description || cellar.description,
      capacity: form.capacity ? parseInt(form.capacity) : cellar.capacity,
      location: form.location || cellar.location,
    });
    setEditCellarId(null);
    setForm({ name: '', description: '', capacity: '', location: '' });
  };

  return (
    <div className="px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">セラー</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1 px-4 py-2 rounded-full text-white text-sm font-medium"
          style={{ background: '#8B1A1A' }}
        >
          <Plus size={16} />
          追加
        </button>
      </div>

      {/* Add cellar form */}
      {showAddForm && (
        <div className="mb-6 p-4 border border-gray-200 rounded-2xl">
          <h3 className="font-semibold mb-4">新しいセラーを追加</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="セラー名 *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
            />
            <input
              type="text"
              placeholder="場所（例: 地下1階）"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
            />
            <input
              type="number"
              placeholder="容量（本数） *"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
            />
            <textarea
              placeholder="説明"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800 resize-none"
              rows={2}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 py-2.5 rounded-full border border-gray-300 text-sm font-medium"
              >
                キャンセル
              </button>
              <button
                onClick={handleAddCellar}
                className="flex-1 py-2.5 rounded-full text-white text-sm font-medium"
                style={{ background: '#8B1A1A' }}
              >
                追加する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cellar list */}
      <div className="space-y-4">
        {cellars.map((cellar) => {
          const cellarWines = storedWines.filter((w) => w.cellarId === cellar.id);
          const cellarValue = cellarWines.reduce((sum, w) => sum + w.purchasePrice, 0);
          const usagePercent = Math.min((cellarWines.length / cellar.capacity) * 100, 100);

          return (
            <div key={cellar.id} className="border border-gray-200 rounded-2xl overflow-hidden">
              {/* Cellar header */}
              <div className="p-4 bg-gray-50 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                    <h3 className="font-bold">{cellar.name}</h3>
                  </div>
                  {cellar.location && (
                    <p className="text-xs text-gray-500 ml-4">{cellar.location}</p>
                  )}
                  {cellar.description && (
                    <p className="text-xs text-gray-400 ml-4">{cellar.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditCellarId(cellar.id);
                      setForm({
                        name: cellar.name,
                        description: cellar.description || '',
                        capacity: String(cellar.capacity),
                        location: cellar.location || '',
                      });
                    }}
                    className="p-2 rounded-full bg-white shadow-sm"
                  >
                    <Edit2 size={14} color="#666" />
                  </button>
                  <button
                    onClick={() => deleteCellar(cellar.id)}
                    className="p-2 rounded-full bg-white shadow-sm"
                  >
                    <Trash2 size={14} color="#E84040" />
                  </button>
                </div>
              </div>

              {/* Edit form */}
              {editCellarId === cellar.id && (
                <div className="p-4 border-b border-gray-100 bg-white">
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="セラー名"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 rounded-lg text-sm outline-none border border-gray-200"
                    />
                    <input
                      type="number"
                      placeholder="容量"
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 rounded-lg text-sm outline-none border border-gray-200"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditCellarId(null)}
                        className="flex-1 py-2 rounded-lg border border-gray-300 text-sm"
                      >
                        キャンセル
                      </button>
                      <button
                        onClick={() => handleEditCellar(cellar.id)}
                        className="flex-1 py-2 rounded-lg text-white text-sm"
                        style={{ background: '#8B1A1A' }}
                      >
                        保存
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">在庫</span>
                  <span className="font-semibold">{cellarWines.length} / {cellar.capacity}本</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${usagePercent}%`, background: '#8B1A1A' }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">在庫評価額</span>
                  <span className="font-medium">¥{cellarValue.toLocaleString()}</span>
                </div>
              </div>

              {/* Wine thumbnails */}
              {cellarWines.length > 0 && (
                <div className="px-4 pb-4">
                  <Link href={`/wines?cellar=${cellar.id}`} className="flex items-center justify-between mb-2">
                    <p className="text-sm text-gray-500">収納中のワイン</p>
                    <div className="flex items-center gap-1 text-xs" style={{ color: '#8B1A1A' }}>
                      すべて見る <ChevronRight size={12} />
                    </div>
                  </Link>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {cellarWines.slice(0, 6).map((wine) => (
                      <Link key={wine.id} href={`/wines/${wine.id}`}>
                        <div className="relative flex-shrink-0 w-16 h-20 bg-gray-100 rounded-lg overflow-hidden">
                          {wine.photo ? (
                            <img src={wine.photo} alt={wine.nameEn} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Wine size={16} color="#C0C0C0" />
                            </div>
                          )}
                          <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] bg-black/50 text-white py-0.5">
                            {wine.menuNumber}
                          </span>
                        </div>
                      </Link>
                    ))}
                    {cellarWines.length > 6 && (
                      <Link href={`/wines?cellar=${cellar.id}`}>
                        <div className="flex-shrink-0 w-16 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                          <span className="text-sm font-semibold text-gray-400">+{cellarWines.length - 6}</span>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
