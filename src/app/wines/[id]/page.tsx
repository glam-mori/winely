'use client';

import { use } from 'react';
import WineDetailPage from '@/components/pages/WineDetailPage';

export default function WineDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <WineDetailPage wineId={id} />;
}
