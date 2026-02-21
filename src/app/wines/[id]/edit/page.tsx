'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, X } from 'lucide-react';
import { useWineStore } from '@/store/wineStore';
import { WineType } from '@/types/wine';

const wineTypes: WineType[] = ['赤', '白', 'ロゼ', 'スパークリング', 'オレンジ', '甘口', '酒精強化', 'その他'];

export default function EditWine({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { wines, cellars, updateWine } = useWineStore();
  const wine = wines.find((w) => w.id === id);

  const [form, setForm] = useState({
    nameEn: wine?.nameEn || '',
    nameJa: wine?.nameJa || '',
    producer: wine?.producer || '',
    appellation: wine?.appellation || '',
    vintage: wine?.vintage ? String(wine.vintage) : '',
    country: wine?.country || '',
    region: wine?.region || '',
    type: wine?.type || ('赤' as WineType),
    grape: wine?.grape || '',
    description: wine?.description || '',
    purchasePrice: wine?.purchasePrice ? String(wine.purchasePrice) : '',
    sellingPrice: wine?.sellingPrice ? String(wine.sellingPrice) : '',
    cellarId: wine?.cellarId || '',
    cellarRow: wine?.cellarRow || '',
    cellarPosition: wine?.cellarPosition || '横置き',
    notes: wine?.notes || '',
    photo: wine?.photo || '',
  });

  const update = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => update('photo', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!wine) return;
    updateWine(id, {
      ...form,
      vintage: form.vintage ? parseInt(form.vintage) : null,
      purchasePrice: parseInt(form.purchasePrice) || 0,
      sellingPrice: parseInt(form.sellingPrice) || 0,
    });
    router.push(`/wines/${id}`);
  };

  if (!wine) {
    return <div className="flex items-center justify-center h-screen text-gray-400">ワインが見つかりません</div>;
  }

  return (
    <div className="app-container min-h-screen bg-white">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold">ワインを編集</h1>
        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-full text-white text-sm font-medium"
          style={{ background: '#8B1A1A' }}
        >
          保存
        </button>
      </div>

      {/* Photo */}
      <label className="block w-full h-44 bg-gray-100 cursor-pointer overflow-hidden">
        {form.photo ? (
          <div className="relative w-full h-full">
            <img src={form.photo} alt="wine" className="w-full h-full object-cover" />
            <button
              onClick={(e) => { e.preventDefault(); update('photo', ''); }}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
            >
              <X size={16} color="white" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
            <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: '#8B1A1A' }}>
              <Camera size={24} color="white" />
            </div>
            <p className="text-sm">写真を変更</p>
          </div>
        )}
        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
      </label>

      <div className="px-4 py-4 space-y-4 pb-20">
        {[
          { label: 'ワイン名（英語）', field: 'nameEn', placeholder: '例: 2019 Chateau Margaux' },
          { label: 'ワイン名（日本語）', field: 'nameJa', placeholder: '例: 2019 シャトー マルゴー' },
          { label: '生産者', field: 'producer', placeholder: '例: Chateau Margaux' },
          { label: 'アペラシオン', field: 'appellation', placeholder: '例: Margaux' },
          { label: 'ヴィンテージ', field: 'vintage', placeholder: 'NVの場合は空欄', type: 'number' },
          { label: '国', field: 'country', placeholder: '例: France' },
          { label: '地域', field: 'region', placeholder: '例: Bordeaux' },
          { label: '使用品種', field: 'grape', placeholder: '例: Cabernet Sauvignon' },
          { label: '仕入れ価格（円）', field: 'purchasePrice', placeholder: '0', type: 'number' },
          { label: '販売価格（税込・円）', field: 'sellingPrice', placeholder: '0', type: 'number' },
          { label: '棚段', field: 'cellarRow', placeholder: '例: 7段' },
        ].map(({ label, field, placeholder, type }) => (
          <div key={field}>
            <label className="block text-xs text-gray-500 mb-1">{label}</label>
            <input
              type={type || 'text'}
              placeholder={placeholder}
              value={form[field as keyof typeof form]}
              onChange={(e) => update(field as keyof typeof form, e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs text-gray-500 mb-1">ワインタイプ</label>
          <div className="flex flex-wrap gap-2">
            {wineTypes.map((type) => (
              <button
                key={type}
                onClick={() => update('type', type)}
                className="px-3 py-1.5 rounded-full text-sm border"
                style={{
                  borderColor: form.type === type ? '#8B1A1A' : '#E5E5E5',
                  color: form.type === type ? '#8B1A1A' : '#666',
                  background: form.type === type ? '#FFF5F5' : 'white',
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">セラー</label>
          <select
            value={form.cellarId}
            onChange={(e) => update('cellarId', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200"
          >
            {cellars.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">テイスティングノート</label>
          <textarea
            placeholder="ワインの味わいや特徴..."
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 resize-none"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">メモ</label>
          <textarea
            placeholder="内部用メモ..."
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 resize-none"
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}
