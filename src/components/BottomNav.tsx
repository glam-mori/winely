'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, List, Camera, BookOpen, Settings } from 'lucide-react';

const navItems = [
  { href: '/', icon: BarChart2, label: 'データ' },
  { href: '/wines', icon: List, label: '一覧' },
  { href: '/add', icon: Camera, label: null, isCenter: true },
  { href: '/cellar', icon: BookOpen, label: 'セラー' },
  { href: '/management', icon: Settings, label: '管理' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-4"
              >
                <div className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
                  style={{ background: '#8B1A1A' }}>
                  <Icon size={24} color="white" />
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 py-1 px-3 min-w-[50px]"
            >
              <Icon
                size={22}
                color={isActive ? '#8B1A1A' : '#999999'}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <span
                className="text-xs"
                style={{ color: isActive ? '#8B1A1A' : '#999999', fontWeight: isActive ? 600 : 400 }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
