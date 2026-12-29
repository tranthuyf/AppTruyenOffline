import { BookOpen, Info, PlusCircle, Smartphone } from 'lucide-react';
import type { AppTab } from '../types/story';

interface BottomNavProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
}

const ITEMS: { id: AppTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'library', label: 'Thư viện', icon: BookOpen },
  { id: 'add', label: 'Thêm', icon: PlusCircle },
  { id: 'about', label: 'Dự án', icon: Info },
  { id: 'export', label: 'Xuất APK', icon: Smartphone },
];

export function BottomNav({ activeTab, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E4DF] bg-[#F8F8F6]/95 backdrop-blur-md md:hidden dark:border-[#232833] dark:bg-[#0F1115]/95 pb-safe"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'text-[#1F4E5F] dark:text-[#6EB5CC]'
                  : 'text-[#666C78] dark:text-[#8E96A4]'
              }`}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.75} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
