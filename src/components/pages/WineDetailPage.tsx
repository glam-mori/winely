'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Search, Printer, Edit, Wine, Globe, User, Calendar,
  MapPin, ChevronRight, X
} from 'lucide-react';
import { useWineStore } from '@/store/wineStore';
import { Wine as WineType, BottleStatus } from '@/types/wine';

const statusColors: Record<BottleStatus, string> = {
  '保管中': '#6B4FA0',
  '販売済み': '#888',
  '飲用済み': '#E87040',
  '紛失': '#E84040',
};

interface WineDetailPageProps {
  wineId: string;
}

export default function WineDetailPage({ wineId }: WineDetailPageProps) {
  const router = useRouter();
  const { wines, cellars, markAsSold, updatePublishStatus, updateBottleStatus } = useWineStore();
  const [showSoldConfirm, setShowSoldConfirm] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const wine = wines.find((w) => w.id === wineId);
  const cellar = wine ? cellars.find((c) => c.id === wine.cellarId) : null;

  if (!wine) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-4">ワインが見つかりません</p>
          <Link href="/wines" className="text-red-800 underline">一覧に戻る</Link>
        </div>
      </div>
    );
  }

  const handleMarkAsSold = () => {
    markAsSold(wine.id);
    setShowSoldConfirm(false);
    router.push('/wines');
  };

  const menuPublicBadge = wine.menuPublishStatus === '公開'
    ? { label: '公開中', color: '#22C55E', bg: '#DCFCE7' }
    : { label: '非公開', color: '#888', bg: '#F5F5F5' };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-semibold text-base">ワイン詳細</h1>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded-full bg-gray-100 text-sm flex items-center gap-1">
            <Printer size={14} />
            印刷
          </button>
          <Link href={`/wines/${wine.id}/edit`} className="px-3 py-1.5 rounded-full bg-gray-100 text-sm flex items-center gap-1">
            <Edit size={14} />
            編集
          </Link>
        </div>
      </div>

      {/* Status bar */}
      <div
        className="flex items-center justify-between px-6 py-3"
        style={{ background: '#6B1A1A' }}
      >
        <div>
          <p className="text-xs text-white/70 mb-0.5">ボトルの管理状況</p>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ background: statusColors[wine.bottleStatus] }}
            ></span>
            <span className="text-white font-medium text-sm">{wine.bottleStatus}（公開）</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/70 mb-0.5">販売価格（税込）</p>
          <p className="text-white font-semibold">¥{wine.sellingPrice.toLocaleString()}</p>
        </div>
      </div>

      {/* Wine photo */}
      <div className="w-full aspect-square bg-gray-100 flex items-center justify-center" style={{ maxHeight: 300 }}>
        {wine.photo ? (
          <img src={wine.photo} alt={wine.nameEn} className="w-full h-full object-cover" style={{ maxHeight: 300 }} />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-300">
            <Wine size={60} />
            <p className="text-sm">写真なし</p>
          </div>
        )}
      </div>

      {/* Menu/retrieval codes */}
      <div
        className="flex items-center justify-between px-6 py-3"
        style={{ background: '#2A0A0A' }}
      >
        <div>
          <p className="text-xs text-white/50">メニュー番号</p>
          <p className="text-white font-bold text-lg">{wine.menuNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/50">取り出しコード</p>
          <p className="text-white font-bold text-lg">{wine.retrievalCode}</p>
        </div>
      </div>

      {/* Wine name */}
      <div className="px-4 py-4 border-b border-gray-100">
        <h2 className="text-xl font-bold mb-1">{wine.nameEn}</h2>
        {wine.nameJa && <p className="text-sm text-gray-500">{wine.nameJa}</p>}
      </div>

      {/* Bottle status */}
      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-sm text-gray-500 mb-3">ボトルの管理状況</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ background: statusColors[wine.bottleStatus] }}
            ></span>
            <span className="font-medium">{wine.bottleStatus}</span>
          </div>
          {wine.bottleStatus === '保管中' && (
            <button
              onClick={() => setShowSoldConfirm(true)}
              className="px-5 py-2.5 rounded-full text-white font-semibold text-sm"
              style={{ background: '#1A1A3A' }}
            >
              販売済みにする
            </button>
          )}
        </div>
        <button
          onClick={() => setShowStatusMenu(!showStatusMenu)}
          className="mt-2 text-sm text-gray-400 underline"
        >
          その他の変更
        </button>
        {showStatusMenu && (
          <div className="mt-2 border border-gray-200 rounded-xl overflow-hidden">
            {(['保管中', '飲用済み', '紛失'] as BottleStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => { updateBottleStatus(wine.id, status); setShowStatusMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
              >
                <span className="w-3 h-3 rounded-full" style={{ background: statusColors[status] }}></span>
                <span className="text-sm">{status}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Menu publish status */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-gray-500">メニュー公開状況</p>
          <span
            className="px-3 py-1 rounded-full text-sm font-semibold"
            style={{ color: menuPublicBadge.color, background: menuPublicBadge.bg }}
          >
            {menuPublicBadge.label}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs text-center">
          {[
            { label: 'ボトルの管理状況', value: wine.bottleStatus === '保管中' ? '保管中' : '非保管' },
            { label: 'ワインリスト', value: wine.listPublishStatus },
            { label: 'ワインセラー', value: wine.cellarPublishStatus },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-gray-400 mb-1">{label}</p>
              <div className="flex items-center justify-center gap-1">
                <span className={`w-3 h-3 rounded-full ${value === '公開' || value === '保管中' ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                <span>{value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* List publish toggle */}
        {cellar?.isPublic && (
          <button
            onClick={() => updatePublishStatus(wine.id, 'listPublishStatus', wine.listPublishStatus === '公開' ? '非公開' : '公開')}
            className="mt-3 w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl"
          >
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${wine.listPublishStatus === '公開' ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span className="text-sm">{wine.listPublishStatus}</span>
            </div>
            <ChevronRight size={16} color="#999" />
          </button>
        )}
      </div>

      {/* Cellar info */}
      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-sm text-gray-500 mb-2">セラー情報（保存先・詳細情報）</p>
        {cellar && (
          <p className="font-medium mb-2">
            {cellar.name}　{wine.cellarRow}・{wine.cellarPosition}
          </p>
        )}
        <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl">
          <span className="text-sm">セラー情報を変更する</span>
          <ChevronRight size={16} color="#999" />
        </button>
      </div>

      {/* Wine details */}
      <div className="px-4 py-4">
        <h3 className="font-semibold mb-4">ワイン情報</h3>
        <div className="space-y-4">
          {[
            { icon: MapPin, label: '生産地', value: wine.appellation },
            { icon: User, label: '生産者', value: wine.producer },
            { icon: Calendar, label: 'ヴィンテージ', value: wine.vintage ? `${wine.vintage}年` : 'NV' },
            { icon: Globe, label: '国', value: wine.country },
            { icon: Globe, label: 'リージョン', value: wine.region },
            { icon: Wine, label: 'タイプ', value: wine.type },
          ].map(({ icon: Icon, label, value }) => (
            value ? (
              <div key={label} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0">
                <Icon size={18} color="#666" className="mt-0.5 flex-shrink-0" />
                <div className="flex-1 flex items-center justify-between">
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="font-medium text-sm">{value}</p>
                </div>
              </div>
            ) : null
          ))}
        </div>

        {wine.grape && (
          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">使用品種</p>
            <p className="text-sm">{wine.grape}</p>
          </div>
        )}

        {wine.description && (
          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">テイスティングノート</p>
            <p className="text-sm leading-relaxed">{wine.description}</p>
          </div>
        )}

        {/* Purchase info */}
        <div className="mt-4 p-4 bg-gray-50 rounded-xl">
          <h4 className="text-sm font-semibold mb-3">仕入れ情報</h4>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">仕入れ価格</span>
            <span className="font-medium">¥{wine.purchasePrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-gray-500">販売価格（税込）</span>
            <span className="font-medium">¥{wine.sellingPrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-gray-500">粗利</span>
            <span className="font-medium text-green-600">
              ¥{(wine.sellingPrice - wine.purchasePrice).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">登録日時</p>
          <p className="text-sm">{new Date(wine.registeredAt).toLocaleDateString('ja-JP')}</p>
        </div>

        {wine.notes && (
          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">メモ</p>
            <p className="text-sm">{wine.notes}</p>
          </div>
        )}
      </div>

      {/* Sold confirmation modal */}
      {showSoldConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" style={{ maxWidth: 430, margin: '0 auto' }}>
          <div className="bg-white w-full rounded-t-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">販売済みにする</h3>
              <button onClick={() => setShowSoldConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              「{wine.nameEn}」を販売済みにしますか？この操作により在庫から除外されます。
            </p>
            <div className="space-y-3">
              <button
                onClick={handleMarkAsSold}
                className="w-full py-3 rounded-full text-white font-semibold"
                style={{ background: '#8B1A1A' }}
              >
                販売済みにする
              </button>
              <button
                onClick={() => setShowSoldConfirm(false)}
                className="w-full py-3 rounded-full border border-gray-300 font-semibold text-gray-700"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
