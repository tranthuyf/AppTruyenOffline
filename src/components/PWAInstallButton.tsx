import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'solid' | 'outline';
  className?: string;
}

export function PWAInstallButton({ variant = 'solid', className = '' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseStyle =
    variant === 'solid'
      ? 'bg-[#1F4E5F] text-white hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF]'
      : 'border border-[#D5D5CE] text-[#17181C] hover:bg-[#EEEEEC] dark:border-[#303644] dark:text-[#E8E6E1] dark:hover:bg-[#222630]';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${baseStyle} ${className}`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Cài ứng dụng</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${baseStyle} ${className}`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Thêm vào màn hình</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-[#E4E4DF] bg-white p-6 text-[#17181C] shadow-xl dark:border-[#2A303C] dark:bg-[#181B22] dark:text-[#E8E6E1]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold">Cài trên iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng hướng dẫn"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#5D636F] hover:bg-[#F2F2EE] dark:text-[#A1A7B3] dark:hover:bg-[#232833]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#454A54] dark:text-[#C5CAD3]">
                <li>1. Chạm biểu tượng <strong>Chia sẻ</strong> trên thanh công cụ Safari.</li>
                <li>2. Cuộn xuống và chọn <strong>Thêm vào màn hình chính</strong>.</li>
                <li>3. Nhấn <strong>Thêm</strong> để đọc truyện offline toàn màn hình.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#1F4E5F] px-4 py-2 text-sm font-medium text-white hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115]"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
