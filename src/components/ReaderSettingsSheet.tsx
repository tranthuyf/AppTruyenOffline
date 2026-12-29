import { AlignJustify, AlignLeft, RotateCcw, ScrollText, BookOpen, X } from 'lucide-react';
import {
  DEFAULT_READER_PREFERENCES,
  READER_FONTS,
  READER_THEMES,
  type ReaderPreferences,
  type ReaderThemeId,
} from '../types/story';

interface ReaderSettingsSheetProps {
  open: boolean;
  onClose: () => void;
  preferences: ReaderPreferences;
  onChange: (next: ReaderPreferences) => void;
}

const THEME_ORDER: ReaderThemeId[] = ['light', 'sepia', 'dusk', 'oled'];

export function ReaderSettingsSheet({
  open,
  onClose,
  preferences,
  onChange,
}: ReaderSettingsSheetProps) {
  if (!open) return null;

  const palette = READER_THEMES[preferences.theme];
  const update = <K extends keyof ReaderPreferences>(key: K, value: ReaderPreferences[K]) => {
    onChange({ ...preferences, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tùy chỉnh giao diện đọc"
        style={{
          backgroundColor: palette.surface,
          color: palette.text,
          borderColor: palette.border,
        }}
        className="relative z-10 flex max-h-[82vh] w-full flex-col rounded-t-3xl border shadow-2xl md:max-w-lg md:rounded-2xl"
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-3 md:hidden">
          <div
            style={{ backgroundColor: palette.border }}
            className="h-1.5 w-10 rounded-full"
          />
        </div>

        <div
          style={{ borderColor: palette.border }}
          className="flex items-center justify-between border-b px-5 py-3.5"
        >
          <h2 className="text-base font-semibold">Tùy chỉnh giao diện đọc</h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_READER_PREFERENCES })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer"
              style={{ color: palette.muted }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Mặc định</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng tùy chỉnh"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg cursor-pointer"
              style={{ color: palette.muted }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 pb-safe">
          {/* Theme selector */}
          <div>
            <p className="mb-2.5 text-xs font-medium" style={{ color: palette.muted }}>
              Màu nền trang sách
            </p>
            <div className="grid grid-cols-4 gap-2.5">
              {THEME_ORDER.map((id) => {
                const t = READER_THEMES[id];
                const active = preferences.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update('theme', id)}
                    style={{
                      backgroundColor: t.bg,
                      color: t.text,
                      borderColor: active ? palette.accent : t.border,
                      boxShadow: active ? `0 0 0 1px ${palette.accent}` : 'none',
                    }}
                    className="flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs font-medium transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span className="text-sm font-semibold">Aa</span>
                    <span className="mt-0.5 text-[11px]">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font selector */}
          <div>
            <p className="mb-2.5 text-xs font-medium" style={{ color: palette.muted }}>
              Kiểu chữ tiếng Việt
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {READER_FONTS.map((font) => {
                const active = preferences.font === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => update('font', font.id)}
                    style={{
                      borderColor: active ? palette.accent : palette.border,
                      backgroundColor: active ? `${palette.accent}18` : 'transparent',
                      color: active ? palette.accent : palette.text,
                    }}
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-2 transition-colors cursor-pointer ${font.className}`}
                  >
                    <span className="text-sm font-semibold">{font.label}</span>
                    <span className="text-[11px] opacity-75">{font.sample}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <SliderRow
              label="Cỡ chữ"
              value={`${preferences.fontSize}px`}
              min={14}
              max={32}
              step={1}
              current={preferences.fontSize}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('fontSize', v)}
            />
            <SliderRow
              label="Giãn dòng"
              value={preferences.lineHeight.toFixed(2)}
              min={1.3}
              max={2.3}
              step={0.05}
              current={preferences.lineHeight}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('lineHeight', v)}
            />
            <SliderRow
              label="Khoảng cách đoạn"
              value={`${preferences.paragraphSpacing}px`}
              min={8}
              max={32}
              step={2}
              current={preferences.paragraphSpacing}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('paragraphSpacing', v)}
            />
            <SliderRow
              label="Căn lề hai bên"
              value={`${preferences.horizontalPadding}px`}
              min={12}
              max={56}
              step={4}
              current={preferences.horizontalPadding}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('horizontalPadding', v)}
            />
            <SliderRow
              label="Làm dịu độ sáng"
              value={`${preferences.dimLevel}%`}
              min={0}
              max={60}
              step={5}
              current={preferences.dimLevel}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('dimLevel', v)}
            />
            <SliderRow
              label="Ánh vàng bảo vệ mắt"
              value={`${preferences.warmthLevel}%`}
              min={0}
              max={45}
              step={5}
              current={preferences.warmthLevel}
              accent={palette.accent}
              track={palette.border}
              muted={palette.muted}
              onChange={(v) => update('warmthLevel', v)}
            />
          </div>

          {/* Reading layout toggles */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <p className="mb-2 text-xs font-medium" style={{ color: palette.muted }}>
                Chế độ đọc
              </p>
              <div
                style={{ borderColor: palette.border }}
                className="grid grid-cols-2 rounded-xl border p-1"
              >
                <button
                  type="button"
                  onClick={() => update('mode', 'scroll')}
                  style={{
                    backgroundColor: preferences.mode === 'scroll' ? palette.accent : 'transparent',
                    color: preferences.mode === 'scroll' ? '#FFFFFF' : palette.text,
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span>Cuộn</span>
                </button>
                <button
                  type="button"
                  onClick={() => update('mode', 'paged')}
                  style={{
                    backgroundColor: preferences.mode === 'paged' ? palette.accent : 'transparent',
                    color: preferences.mode === 'paged' ? '#FFFFFF' : palette.text,
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Lật trang</span>
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium" style={{ color: palette.muted }}>
                Căn lề chữ
              </p>
              <div
                style={{ borderColor: palette.border }}
                className="grid grid-cols-2 rounded-xl border p-1"
              >
                <button
                  type="button"
                  onClick={() => update('textAlign', 'left')}
                  style={{
                    backgroundColor: preferences.textAlign === 'left' ? palette.accent : 'transparent',
                    color: preferences.textAlign === 'left' ? '#FFFFFF' : palette.text,
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                  <span>Trái</span>
                </button>
                <button
                  type="button"
                  onClick={() => update('textAlign', 'justify')}
                  style={{
                    backgroundColor: preferences.textAlign === 'justify' ? palette.accent : 'transparent',
                    color: preferences.textAlign === 'justify' ? '#FFFFFF' : palette.text,
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  <AlignJustify className="h-3.5 w-3.5" />
                  <span>Đều</span>
                </button>
              </div>
            </div>
          </div>

          <label className="flex min-h-[44px] items-center justify-between gap-4 pt-1 cursor-pointer">
            <span className="text-sm font-medium">Thụt đầu dòng mỗi đoạn</span>
            <input
              type="checkbox"
              checked={preferences.indentParagraphs}
              onChange={(e) => update('indentParagraphs', e.target.checked)}
              className="h-5 w-5 accent-[#1F4E5F] cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

interface SliderRowProps {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  current: number;
  accent: string;
  track: string;
  muted: string;
  onChange: (value: number) => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  current,
  accent,
  track,
  muted,
  onChange,
}: SliderRowProps) {
  const pct = ((current - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span style={{ color: muted }} className="font-medium">
          {label}
        </span>
        <span className="tabular-nums font-semibold">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          color: accent,
          background: `linear-gradient(to right, ${accent} 0%, ${accent} ${pct}%, ${track} ${pct}%, ${track} 100%)`,
        }}
        className="reader-slider w-full"
      />
    </div>
  );
}
