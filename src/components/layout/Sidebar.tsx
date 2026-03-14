'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Plug,
  Megaphone,
  Link2,
  Globe,
  Users,
} from 'lucide-react';

const navigation = [
  { name: '대시보드', href: '/', icon: LayoutDashboard },
  { name: '플랫폼 연동', href: '/platforms', icon: Plug },
  { name: '캠페인 관리', href: '/campaigns', icon: Megaphone },
  { name: 'UTM 설정', href: '/utm', icon: Link2 },
  { name: '랜딩페이지', href: '/landing-pages', icon: Globe },
  { name: 'CRM 연동', href: '/crm', icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-primary-700">Ad Manager</h1>
        <p className="text-xs text-gray-500 mt-1">광고 통합 관리 대시보드</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-400">v0.1.0</div>
      </div>
    </aside>
  );
}
