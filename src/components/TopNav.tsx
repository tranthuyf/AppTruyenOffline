import { Moon, Sun } from 'lucide-react';
import type { AppTab } from '../types/story';

interface TopNavProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  onContinueReading: () => void;
  hasLastStory: boolean;
  appDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'library', label: 'Thư viện' },
  { id: 'add', label: 'Thêm truyện' },
  { id: 'about', label: 'Dự án' },
  { id: 'export', label: 'Xuất APK' },
];

export function TopNav({
  activeTab,
  onNavigate,
  onContinueReading,
  hasLastStory,
  appDarkMode,
  onToggleDarkMode,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E4DF] bg-[#F8F8F6]/90 backdrop-blur-md dark:border-[#232833] dark:bg-[#0F1115]/90 pt-safe">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('library')}
          className="font-display text-xl font-bold tracking-tight text-[#17181C] dark:text-[#F0EEE9] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4E5F] rounded"
        >
          Mực Đêm
        </button>

        {/* Zone 2: Clean single-line text nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1F4E5F] dark:text-[#6EB5CC]'
                    : 'text-[#555B66] hover:text-[#17181C] dark:text-[#A0A7B4] dark:hover:text-[#F0EEE9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#1F4E5F] dark:bg-[#6EB5CC]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (plus mobile theme switch) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={appDarkMode ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
            className="flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#454A54] hover:bg-[#ECECE8] dark:text-[#C5CAD3] dark:hover:bg-[#1E222B] cursor-pointer"
          >
            {appDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onContinueReading}
            className="hidden md:inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1F4E5F] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF] cursor-pointer"
          >
            {hasLastStory ? 'Đọc tiếp' : 'Bắt đầu đọc'}
          </button>
        </div>
      </div>
    </header>
  );
}
