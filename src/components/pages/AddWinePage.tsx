'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, X } from 'lucide-react';
import { useWineStore } from '@/store/wineStore';
import { WineType } from '@/types/wine';

const wineTypes: WineType[] = ['赤', '白', 'ロゼ', 'スパークリング', 'オレンジ', '甘口', '酒精強化', 'その他'];

interface FormData {
  nameEn: string;
  nameJa: string;
  producer: string;
  appellation: string;
  vintage: string;
  country: string;
  region: string;
  type: WineType;
  grape: string;
  description: string;
  purchasePrice: string;
  sellingPrice: string;
  cellarId: string;
  cellarRow: string;
  cellarPosition: string;
  notes: string;
  photo: string;
}

export default function AddWinePage() {
  const router = useRouter();
  const { cellars, addWine, generateMenuNumber } = useWineStore();
  const [form, setForm] = useState<FormData>({
    nameEn: '',
    nameJa: '',
    producer: '',
    appellation: '',
    vintage: '',
    country: 'France',
    region: '',
    type: '赤',
    grape: '',
    description: '',
    purchasePrice: '',
    sellingPrice: '',
    cellarId: cellars[0]?.id || '',
    cellarRow: '',
    cellarPosition: '横置き',
    notes: '',
    photo: '',
  });
  const [activeSection, setActiveSection] = useState<string>('basic');

  const update = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => update('photo', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!form.nameEn || !form.producer) return;
    const menuNumber = generateMenuNumber();
    const retrievalCode = `A${Math.floor(Math.random() * 900) + 100}`;
    addWine({
      menuNumber,
      retrievalCode,
      nameEn: form.nameEn,
      nameJa: form.nameJa,
      producer: form.producer,
      appellation: form.appellation,
      vintage: form.vintage ? parseInt(form.vintage) : null,
      country: form.country,
      region: form.region,
      type: form.type,
      grape: form.grape,
      description: form.description,
      purchasePrice: parseInt(form.purchasePrice) || 0,
      sellingPrice: parseInt(form.sellingPrice) || 0,
      bottleStatus: '保管中',
      listPublishStatus: '公開',
      cellarPublishStatus: '公開',
      menuPublishStatus: '公開',
      cellarId: form.cellarId || cellars[0]?.id || '',
      cellarRow: form.cellarRow,
      cellarPosition: form.cellarPosition,
      photo: form.photo,
      notes: form.notes,
    });
    router.push('/wines');
  };

  const sections = [
    { key: 'basic', label: '基本情報' },
    { key: 'detail', label: '詳細情報' },
    { key: 'storage', label: '保管情報' },
    { key: 'price', label: '価格' },
  ];

  return (
    <div className="app-container min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold">ワインを追加</h1>
        <button
          onClick={handleSubmit}
          disabled={!form.nameEn || !form.producer}
          className="px-4 py-2 rounded-full text-white text-sm font-medium disabled:opacity-40"
          style={{ background: '#8B1A1A' }}
        >
          保存
        </button>
      </div>

      {/* Photo upload */}
      <div className="relative">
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
              <p className="text-sm">写真を追加</p>
            </div>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        </label>
      </div>

      {/* Section tabs */}
      <div className="flex border-b border-gray-100 overflow-x-auto">
        {sections.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key)}
            className="px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors"
            style={{
              borderColor: activeSection === key ? '#8B1A1A' : 'transparent',
              color: activeSection === key ? '#8B1A1A' : '#999',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="px-4 py-4 space-y-4 pb-20">
        {activeSection === 'basic' && (
          <>
            <div>
              <label className="block text-xs text-gray-500 mb-1">ワイン名（英語）*</label>
              <input
                type="text"
                placeholder="例: 2019 Chateau Margaux"
                value={form.nameEn}
                onChange={(e) => update('nameEn', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">ワイン名（日本語）</label>
              <input
                type="text"
                placeholder="例: 2019 シャトー マルゴー"
                value={form.nameJa}
                onChange={(e) => update('nameJa', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">生産者 *</label>
              <input
                type="text"
                placeholder="例: Chateau Margaux"
                value={form.producer}
                onChange={(e) => update('producer', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">ワインタイプ</label>
              <div className="flex flex-wrap gap-2">
                {wineTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => update('type', type)}
                    className="px-3 py-1.5 rounded-full text-sm font-medium border transition-colors"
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
              <label className="block text-xs text-gray-500 mb-1">ヴィンテージ</label>
              <input
                type="number"
                placeholder="例: 2019（NVの場合は空欄）"
                value={form.vintage}
                onChange={(e) => update('vintage', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
                min="1900"
                max="2030"
              />
            </div>
          </>
        )}

        {activeSection === 'detail' && (
          <>
            <div>
              <label className="block text-xs text-gray-500 mb-1">国</label>
              <input
                type="text"
                placeholder="例: France"
                value={form.country}
                onChange={(e) => update('country', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">地域</label>
              <input
                type="text"
                placeholder="例: Bordeaux"
                value={form.region}
                onChange={(e) => update('region', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">アペラシオン</label>
              <input
                type="text"
                placeholder="例: Margaux"
                value={form.appellation}
                onChange={(e) => update('appellation', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">使用品種</label>
              <input
                type="text"
                placeholder="例: Cabernet Sauvignon, Merlot"
                value={form.grape}
                onChange={(e) => update('grape', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">テイスティングノート</label>
              <textarea
                placeholder="ワインの味わいや特徴を記入..."
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800 resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">メモ</label>
              <textarea
                placeholder="内部用メモ..."
                value={form.notes}
                onChange={(e) => update('notes', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800 resize-none"
                rows={2}
              />
            </div>
          </>
        )}

        {activeSection === 'storage' && (
          <>
            <div>
              <label className="block text-xs text-gray-500 mb-1">セラー</label>
              <select
                value={form.cellarId}
                onChange={(e) => update('cellarId', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              >
                {cellars.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">棚段</label>
              <input
                type="text"
                placeholder="例: 7段"
                value={form.cellarRow}
                onChange={(e) => update('cellarRow', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">置き方</label>
              <div className="flex gap-3">
                {['横置き', '縦置き'].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => update('cellarPosition', pos)}
                    className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                    style={{
                      borderColor: form.cellarPosition === pos ? '#8B1A1A' : '#E5E5E5',
                      color: form.cellarPosition === pos ? '#8B1A1A' : '#666',
                      background: form.cellarPosition === pos ? '#FFF5F5' : 'white',
                    }}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {activeSection === 'price' && (
          <>
            <div>
              <label className="block text-xs text-gray-500 mb-1">仕入れ価格（円）</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                <input
                  type="number"
                  placeholder="0"
                  value={form.purchasePrice}
                  onChange={(e) => update('purchasePrice', e.target.value)}
                  className="w-full pl-8 pr-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">販売価格（税込・円）</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                <input
                  type="number"
                  placeholder="0"
                  value={form.sellingPrice}
                  onChange={(e) => update('sellingPrice', e.target.value)}
                  className="w-full pl-8 pr-4 py-3 bg-gray-50 rounded-xl text-sm outline-none border border-gray-200 focus:border-red-800"
                />
              </div>
            </div>
            {form.purchasePrice && form.sellingPrice && (
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">粗利</p>
                <p className="text-xl font-bold" style={{ color: '#22C55E' }}>
                  ¥{(parseInt(form.sellingPrice) - parseInt(form.purchasePrice)).toLocaleString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  粗利率: {Math.round(((parseInt(form.sellingPrice) - parseInt(form.purchasePrice)) / parseInt(form.sellingPrice)) * 100)}%
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
