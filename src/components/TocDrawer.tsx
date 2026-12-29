import { useState } from 'react';
import { Bookmark, Trash2, X } from 'lucide-react';
import type { BookmarkItem, ReaderThemePalette, Story } from '../types/story';

interface TocDrawerProps {
  open: boolean;
  onClose: () => void;
  story: Story;
  currentChapterIndex: number;
  bookmarks: BookmarkItem[];
  palette: ReaderThemePalette;
  onSelectChapter: (index: number, scrollPercent?: number) => void;
  onDeleteBookmark: (bookmarkId: string) => void;
}

export function TocDrawer({
  open,
  onClose,
  story,
  currentChapterIndex,
  bookmarks,
  palette,
  onSelectChapter,
  onDeleteBookmark,
}: TocDrawerProps) {
  const [tab, setTab] = useState<'chapters' | 'bookmarks'>('chapters');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mục lục và đánh dấu"
        style={{
          backgroundColor: palette.surface,
          color: palette.text,
          borderColor: palette.border,
        }}
        className="relative z-10 flex h-full w-full max-w-sm flex-col border-r shadow-2xl pt-safe"
      >
        <div
          style={{ borderColor: palette.border }}
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
        >
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold leading-snug truncate">
              {story.title}
            </h2>
            <p style={{ color: palette.muted }} className="mt-0.5 text-xs truncate">
              {story.author} · {story.chapters.length} chương
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng mục lục"
            style={{ color: palette.muted }}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          style={{ borderColor: palette.border }}
          className="grid grid-cols-2 border-b px-5 pt-2"
        >
          <button
            type="button"
            onClick={() => setTab('chapters')}
            style={{
              color: tab === 'chapters' ? palette.accent : palette.muted,
              borderColor: tab === 'chapters' ? palette.accent : 'transparent',
            }}
            className="min-h-[42px] border-b-2 text-sm font-medium transition-colors cursor-pointer"
          >
            Mục lục
          </button>
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            style={{
              color: tab === 'bookmarks' ? palette.accent : palette.muted,
              borderColor: tab === 'bookmarks' ? palette.accent : 'transparent',
            }}
            className="min-h-[42px] border-b-2 text-sm font-medium transition-colors cursor-pointer tabular-nums"
          >
            Đánh dấu ({bookmarks.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 pb-safe">
          {tab === 'chapters' ? (
            <ul className="space-y-1">
              {story.chapters.map((chapter, idx) => {
                const isCurrent = idx === currentChapterIndex;
                return (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(idx, 0);
                        onClose();
                      }}
                      style={{
                        backgroundColor: isCurrent ? `${palette.accent}18` : 'transparent',
                        color: isCurrent ? palette.accent : palette.text,
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors hover:opacity-90 cursor-pointer"
                    >
                      <span className="line-clamp-2 font-medium">{chapter.title}</span>
                      {isCurrent && (
                        <span className="shrink-0 text-[11px] font-semibold">Đang đọc</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : bookmarks.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <Bookmark
                className="mx-auto h-7 w-7 opacity-40"
                style={{ color: palette.muted }}
              />
              <p className="mt-3 text-sm font-medium">Chưa có dấu trang nào</p>
              <p style={{ color: palette.muted }} className="mt-1 text-xs leading-relaxed">
                Nhấn biểu tượng đánh dấu ở thanh công cụ phía trên để lưu lại vị trí hoặc ghi chú đoạn hay.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {bookmarks.map((bm) => (
                <li
                  key={bm.id}
                  style={{ borderColor: palette.border }}
                  className="rounded-xl border p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(bm.chapterIndex, bm.scrollPercent);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p
                        style={{ color: palette.accent }}
                        className="text-xs font-semibold truncate tabular-nums"
                      >
                        {bm.chapterTitle} · {Math.round(bm.scrollPercent)}%
                      </p>
                      {bm.note && <p className="mt-1 text-sm font-medium">{bm.note}</p>}
                      {bm.excerpt && (
                        <p
                          style={{ color: palette.muted }}
                          className="mt-1 text-xs leading-relaxed line-clamp-2"
                        >
                          “{bm.excerpt}”
                        </p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(bm.id)}
                      aria-label="Xóa dấu trang"
                      style={{ color: palette.muted }}
                      className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg hover:opacity-80 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
