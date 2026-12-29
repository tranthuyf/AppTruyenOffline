import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  List,
  SlidersHorizontal,
} from 'lucide-react';
import {
  READER_FONTS,
  READER_THEMES,
  type BookmarkItem,
  type ReaderPreferences,
  type ReadingProgress,
  type Story,
} from '../types/story';
import { ReaderSettingsSheet } from './ReaderSettingsSheet';
import { TocDrawer } from './TocDrawer';

interface ReaderViewProps {
  story: Story;
  initialProgress?: ReadingProgress;
  initialChapterIndex?: number;
  bookmarks: BookmarkItem[];
  preferences: ReaderPreferences;
  onUpdatePreferences: (next: ReaderPreferences) => void;
  onSaveProgress: (progress: ReadingProgress) => void;
  onAddBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => void;
  onDeleteBookmark: (bookmarkId: string) => void;
  onBack: () => void;
}

export function ReaderView({
  story,
  initialProgress,
  initialChapterIndex,
  bookmarks,
  preferences,
  onUpdatePreferences,
  onSaveProgress,
  onAddBookmark,
  onDeleteBookmark,
  onBack,
}: ReaderViewProps) {
  const safeInitialChapter = Math.min(
    Math.max(0, initialChapterIndex ?? initialProgress?.chapterIndex ?? 0),
    Math.max(0, story.chapters.length - 1)
  );
  const startAtSavedScroll =
    initialChapterIndex === undefined || initialChapterIndex === initialProgress?.chapterIndex;

  const [chapterIndex, setChapterIndex] = useState(safeInitialChapter);
  const [scrollPercent, setScrollPercent] = useState(
    startAtSavedScroll ? initialProgress?.scrollPercent ?? 0 : 0
  );
  const [pageIndex, setPageIndex] = useState(initialProgress?.pageIndex ?? 0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageWidth, setPageWidth] = useState(360);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [bookmarkModalOpen, setBookmarkModalOpen] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pagedTrackRef = useRef<HTMLDivElement>(null);
  const pagedViewportRef = useRef<HTMLDivElement>(null);

  const palette = READER_THEMES[preferences.theme];
  const fontMeta = READER_FONTS.find((f) => f.id === preferences.font) ?? READER_FONTS[0];
  const chapter = story.chapters[chapterIndex] ?? story.chapters[0];

  const paragraphs = useMemo(() => {
    if (!chapter) return [];
    return chapter.content
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [chapter]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2000);
  }, []);

  // Measure pages for paged mode
  const recalcPages = useCallback(() => {
    if (preferences.mode !== 'paged') return;
    const viewport = pagedViewportRef.current;
    const track = pagedTrackRef.current;
    if (!viewport || !track) return;
    const innerWidth = Math.max(200, viewport.clientWidth - preferences.horizontalPadding * 2);
    setPageWidth(innerWidth);
    const gap = 48;
    const stride = innerWidth + gap;
    const scrollW = track.scrollWidth || innerWidth;
    const count = Math.max(1, Math.round((scrollW + gap) / stride));
    setTotalPages(count);
    setPageIndex((prev) => Math.min(prev, count - 1));
  }, [preferences.mode, preferences.horizontalPadding]);

  useEffect(() => {
    const id = window.requestAnimationFrame(recalcPages);
    window.addEventListener('resize', recalcPages);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('resize', recalcPages);
    };
  }, [recalcPages, pageWidth, chapterIndex, preferences.fontSize, preferences.lineHeight, preferences.paragraphSpacing, preferences.horizontalPadding, preferences.font]);

  // Restore scroll position on mount / chapter switch
  useEffect(() => {
    if (preferences.mode !== 'scroll') return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const targetTop =
      chapterIndex === safeInitialChapter && startAtSavedScroll && initialProgress
        ? ((el.scrollHeight - el.clientHeight) * Math.min(100, initialProgress.scrollPercent)) / 100
        : 0;
    el.scrollTop = Number.isFinite(targetTop) ? targetTop : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterIndex, preferences.mode]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (settingsOpen || tocOpen || bookmarkModalOpen) {
        if (e.key === 'Escape') {
          setSettingsOpen(false);
          setTocOpen(false);
          setBookmarkModalOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        if (preferences.mode === 'paged' && pageIndex < totalPages - 1) {
          setPageIndex((p) => p + 1);
        } else if (chapterIndex < story.chapters.length - 1) {
          goToChapter(chapterIndex + 1, 0);
        }
      } else if (e.key === 'ArrowLeft') {
        if (preferences.mode === 'paged' && pageIndex > 0) {
          setPageIndex((p) => p - 1);
        } else if (chapterIndex > 0) {
          goToChapter(chapterIndex - 1, 0);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsOpen, tocOpen, bookmarkModalOpen, preferences.mode, pageIndex, totalPages, chapterIndex, story.chapters.length]);

  const persistProgress = useCallback(
    (cIdx: number, pct: number, pIdx = 0) => {
      onSaveProgress({
        storyId: story.id,
        chapterIndex: cIdx,
        scrollPercent: Math.max(0, Math.min(100, pct)),
        pageIndex: pIdx,
        lastReadAt: Date.now(),
      });
    },
    [onSaveProgress, story.id]
  );

  // Sync progress when paged mode turns page
  useEffect(() => {
    if (preferences.mode !== 'paged') return;
    const pct = totalPages <= 1 ? 100 : (pageIndex / (totalPages - 1)) * 100;
    setScrollPercent(pct);
    persistProgress(chapterIndex, pct, pageIndex);
  }, [preferences.mode, pageIndex, totalPages, chapterIndex, persistProgress]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const pct = maxScroll <= 0 ? 100 : Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    setScrollPercent(pct);
    persistProgress(chapterIndex, pct, 0);
  };

  const goToChapter = (index: number, targetPercent = 0) => {
    const clamped = Math.max(0, Math.min(story.chapters.length - 1, index));
    setChapterIndex(clamped);
    setPageIndex(0);
    setScrollPercent(targetPercent);
    persistProgress(clamped, targetPercent, 0);
    if (preferences.mode === 'scroll') {
      window.requestAnimationFrame(() => {
        const el = scrollContainerRef.current;
        if (el) {
          const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
          el.scrollTop = (maxScroll * targetPercent) / 100;
        }
      });
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('a')) return;
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;

    if (preferences.mode === 'paged') {
      if (relX < 0.28) {
        if (pageIndex > 0) {
          setPageIndex((p) => p - 1);
        } else if (chapterIndex > 0) {
          goToChapter(chapterIndex - 1, 0);
        }
        return;
      }
      if (relX > 0.72) {
        if (pageIndex < totalPages - 1) {
          setPageIndex((p) => p + 1);
        } else if (chapterIndex < story.chapters.length - 1) {
          goToChapter(chapterIndex + 1, 0);
        }
        return;
      }
    }

    setChromeVisible((prev) => !prev);
  };

  const handleSaveBookmark = () => {
    if (!chapter) return;
    const excerpt = paragraphs[0]?.slice(0, 120) ?? '';
    onAddBookmark({
      storyId: story.id,
      chapterIndex,
      chapterTitle: chapter.title,
      note: bookmarkNote.trim() || `Dấu trang tại ${Math.round(scrollPercent)}%`,
      excerpt,
      scrollPercent,
    });
    setBookmarkNote('');
    setBookmarkModalOpen(false);
    showToast('Đã lưu dấu trang');
  };

  const chapterProgressDisplay =
    preferences.mode === 'paged'
      ? `Trang ${pageIndex + 1}/${totalPages}`
      : `${Math.round(scrollPercent)}%`;

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
      }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-200"
    >
      {/* Dimmer & warmth optical protection overlays */}
      {preferences.dimLevel > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-black"
          style={{ opacity: preferences.dimLevel / 100 }}
        />
      )}
      {preferences.warmthLevel > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-[#FFB347]"
          style={{ opacity: preferences.warmthLevel / 160, mixBlendMode: 'multiply' }}
        />
      )}

      {/* Top Reader Toolbar */}
      <header
        style={{
          backgroundColor: `${palette.surface}F2`,
          borderColor: palette.border,
          transform: chromeVisible ? 'translateY(0)' : 'translateY(-100%)',
          opacity: chromeVisible ? 1 : 0,
        }}
        className="fixed left-0 right-0 top-0 z-30 border-b backdrop-blur-md transition-all duration-200 pt-safe"
      >
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:px-5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-medium transition-opacity hover:opacity-75 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Thư viện</span>
          </button>

          <div className="min-w-0 flex-1 text-center px-1">
            <p className="text-xs font-semibold truncate">{story.title}</p>
            <p style={{ color: palette.muted }} className="text-[11px] truncate">
              {chapter?.title}
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setBookmarkModalOpen(true)}
              aria-label="Đánh dấu trang"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-opacity hover:opacity-75 cursor-pointer"
            >
              <Bookmark className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setTocOpen(true)}
              aria-label="Mở mục lục"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-opacity hover:opacity-75 cursor-pointer"
            >
              <List className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Tùy chỉnh giao diện đọc"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-opacity hover:opacity-75 cursor-pointer"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Reading Content */}
      {preferences.mode === 'scroll' ? (
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onClick={handleCanvasClick}
          className="flex-1 overflow-y-auto pt-20 pb-28"
        >
          <article
            style={{
              paddingLeft: `${preferences.horizontalPadding}px`,
              paddingRight: `${preferences.horizontalPadding}px`,
            }}
            className={`mx-auto max-w-[760px] ${fontMeta.className}`}
          >
            <header className="mb-8 text-center">
              <p
                style={{ color: palette.muted }}
                className="text-xs font-medium tabular-nums"
              >
                Chương {chapterIndex + 1} / {story.chapters.length}
              </p>
              <h1
                className="mt-2 font-display text-2xl sm:text-3xl font-bold leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {chapter?.title}
              </h1>
            </header>

            <div
              style={{
                fontSize: `${preferences.fontSize}px`,
                lineHeight: preferences.lineHeight,
                textAlign: preferences.textAlign,
              }}
            >
              {paragraphs.map((para, i) => (
                <p
                  key={i}
                  style={{
                    marginBottom: `${preferences.paragraphSpacing}px`,
                    textIndent: preferences.indentParagraphs ? '1.75em' : '0',
                  }}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* End-of-chapter controls */}
            <div
              style={{ borderColor: palette.border }}
              className="mt-12 flex items-center justify-between gap-4 border-t pt-6"
            >
              <button
                type="button"
                disabled={chapterIndex === 0}
                onClick={() => goToChapter(chapterIndex - 1, 0)}
                style={{ borderColor: palette.border }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Chương trước</span>
              </button>

              <button
                type="button"
                disabled={chapterIndex >= story.chapters.length - 1}
                onClick={() => goToChapter(chapterIndex + 1, 0)}
                style={{
                  backgroundColor:
                    chapterIndex >= story.chapters.length - 1 ? 'transparent' : palette.accent,
                  color: chapterIndex >= story.chapters.length - 1 ? palette.muted : '#FFFFFF',
                  borderColor: palette.border,
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Chương sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      ) : (
        <div
          onClick={handleCanvasClick}
          className="relative flex flex-1 flex-col overflow-hidden pt-16 pb-20"
        >
          <div
            ref={pagedViewportRef}
            className="mx-auto h-full w-full max-w-[780px] overflow-hidden"
            style={{
              paddingLeft: `${preferences.horizontalPadding}px`,
              paddingRight: `${preferences.horizontalPadding}px`,
            }}
          >
            <div
              ref={pagedTrackRef}
              className={`h-full transition-transform duration-300 ease-out ${fontMeta.className}`}
              style={{
                columnWidth: `${pageWidth}px`,
                columnGap: '48px',
                columnFill: 'auto',
                transform: `translateX(-${pageIndex * (pageWidth + 48)}px)`,
                fontSize: `${preferences.fontSize}px`,
                lineHeight: preferences.lineHeight,
                textAlign: preferences.textAlign,
              }}
            >
              <h1 className="mb-5 font-display text-2xl font-bold leading-snug">
                {chapter?.title}
              </h1>
              {paragraphs.map((para, i) => (
                <p
                  key={i}
                  style={{
                    marginBottom: `${preferences.paragraphSpacing}px`,
                    textIndent: preferences.indentParagraphs ? '1.75em' : '0',
                  }}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          <p
            style={{ color: palette.muted }}
            className="mt-2 text-center text-[11px] tabular-nums"
          >
            Chạm mép trái/phải để lật trang · {chapterProgressDisplay}
          </p>
        </div>
      )}

      {/* Bottom Reader Bar */}
      <footer
        style={{
          backgroundColor: `${palette.surface}F2`,
          borderColor: palette.border,
          transform: chromeVisible ? 'translateY(0)' : 'translateY(100%)',
          opacity: chromeVisible ? 1 : 0,
        }}
        className="fixed bottom-0 left-0 right-0 z-30 border-t backdrop-blur-md transition-all duration-200 pb-safe"
      >
        <div className="mx-auto max-w-4xl px-4 py-2.5">
          {/* Progress hairline */}
          <div
            style={{ backgroundColor: palette.border }}
            className="mb-2 h-1 w-full overflow-hidden rounded-full"
          >
            <div
              style={{
                width: `${Math.max(2, Math.min(100, scrollPercent))}%`,
                backgroundColor: palette.accent,
              }}
              className="h-full rounded-full transition-all duration-150"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={chapterIndex === 0}
              onClick={() => goToChapter(chapterIndex - 1, 0)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 font-medium disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>

            <span style={{ color: palette.muted }} className="tabular-nums font-medium">
              Chương {chapterIndex + 1}/{story.chapters.length} · {chapterProgressDisplay}
            </span>

            <button
              type="button"
              disabled={chapterIndex >= story.chapters.length - 1}
              onClick={() => goToChapter(chapterIndex + 1, 0)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 font-medium disabled:opacity-35 cursor-pointer"
            >
              <span>Sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Bookmark quick modal */}
      {bookmarkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setBookmarkModalOpen(false)}
          />
          <div
            style={{
              backgroundColor: palette.surface,
              color: palette.text,
              borderColor: palette.border,
            }}
            className="relative z-10 w-full max-w-sm rounded-2xl border p-5 shadow-2xl"
          >
            <h3 className="font-display text-lg font-semibold">Lưu dấu trang</h3>
            <p style={{ color: palette.muted }} className="mt-1 text-xs tabular-nums">
              {chapter?.title} · {Math.round(scrollPercent)}%
            </p>
            <input
              type="text"
              value={bookmarkNote}
              onChange={(e) => setBookmarkNote(e.target.value)}
              placeholder="Ghi chú ngắn (tùy chọn)..."
              style={{
                borderColor: palette.border,
                backgroundColor: palette.bg,
                color: palette.text,
              }}
              className="mt-4 h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookmarkModalOpen(false)}
                style={{ color: palette.muted }}
                className="min-h-[42px] rounded-xl px-4 text-sm font-medium cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveBookmark}
                style={{ backgroundColor: palette.accent, color: '#FFFFFF' }}
                className="min-h-[42px] rounded-xl px-5 text-sm font-medium cursor-pointer"
              >
                Lưu lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast confirmation */}
      {toast && (
        <div
          style={{ backgroundColor: palette.accent, color: '#FFFFFF' }}
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      <ReaderSettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        onChange={onUpdatePreferences}
      />

      <TocDrawer
        open={tocOpen}
        onClose={() => setTocOpen(false)}
        story={story}
        currentChapterIndex={chapterIndex}
        bookmarks={bookmarks}
        palette={palette}
        onSelectChapter={goToChapter}
        onDeleteBookmark={onDeleteBookmark}
      />
    </div>
  );
}
