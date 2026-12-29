import { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Heart,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { estimateReadingMinutes, exportStoryAsTxt } from '../lib/storage';
import type { ReadingProgress, Story } from '../types/story';
import { PWAInstallButton } from './PWAInstallButton';
import { StoryCover } from './StoryCover';

interface LibraryViewProps {
  stories: Story[];
  progressMap: Record<string, ReadingProgress>;
  bookmarkCounts: Record<string, number>;
  initialSearchQuery?: string;
  onClearInitialSearch?: () => void;
  appDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenStory: (story: Story) => void;
  onToggleFavorite: (storyId: string) => void;
  onDeleteStory: (storyId: string) => void;
  onRestoreSamples: () => void;
  onGoToAdd: () => void;
}

export function LibraryView({
  stories,
  progressMap,
  bookmarkCounts,
  initialSearchQuery = '',
  onClearInitialSearch,
  appDarkMode,
  onToggleDarkMode,
  onOpenStory,
  onToggleFavorite,
  onDeleteStory,
  onRestoreSamples,
  onGoToAdd,
}: LibraryViewProps) {
  const isOnline = useOnlineStatus();
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>('Tất cả');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const genres = useMemo(() => {
    const unique = Array.from(new Set(stories.map((s) => s.genre)));
    return ['Tất cả', 'Yêu thích', ...unique];
  }, [stories]);

  const featuredStory = useMemo(() => {
    if (stories.length === 0) return null;
    const progressEntries = Object.values(progressMap).sort((a, b) => b.lastReadAt - a.lastReadAt);
    for (const p of progressEntries) {
      const match = stories.find((s) => s.id === p.storyId);
      if (match) return match;
    }
    return stories[0];
  }, [stories, progressMap]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      const matchGenre =
        selectedGenre === 'Tất cả'
          ? true
          : selectedGenre === 'Yêu thích'
          ? Boolean(story.isFavorite)
          : story.genre === selectedGenre;
      const matchSearch =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q) ||
        story.genre.toLowerCase().includes(q) ||
        (story.tags ?? []).some((t) => t.toLowerCase().includes(q));
      return matchGenre && matchSearch;
    });
  }, [stories, searchQuery, selectedGenre]);

  const totalChapters = useMemo(
    () => stories.reduce((acc, s) => acc + s.chapters.length, 0),
    [stories]
  );

  const totalFavorites = useMemo(
    () => stories.filter((s) => s.isFavorite).length,
    [stories]
  );

  const featuredProgress = featuredStory ? progressMap[featuredStory.id] : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Quiet offline notice when disconnected */}
      {!isOnline && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-[#DFC99B] bg-[#FBF4E4] px-4 py-3 text-sm text-[#6B4E1A] dark:border-[#5D4B28] dark:bg-[#292214] dark:text-[#E6CFA0]">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>Đang ở chế độ ngoại tuyến — toàn bộ truyện đã lưu trên thiết bị vẫn đọc bình thường.</span>
        </div>
      )}

      {/* Featured reading hero split */}
      {featuredStory && (
        <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
                {featuredProgress ? 'Đang đọc gần đây' : 'Gợi ý đọc hôm nay'}
                <span aria-hidden="true"> · </span>
                <span>{featuredStory.genre}</span>
                <span aria-hidden="true"> · </span>
                <span>Đã lưu offline</span>
              </p>

              <h1
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.12] tracking-tight text-[#17181C] dark:text-[#F0EEE9]"
                style={{ textWrap: 'balance' }}
              >
                {featuredStory.title}
              </h1>

              <p className="mt-3 text-sm font-medium text-[#454A54] dark:text-[#C5CAD3]">
                {featuredStory.author}
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{featuredStory.chapters.length} chương</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">~{estimateReadingMinutes(featuredStory)} phút đọc</span>
              </p>

              <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#4A505C] dark:text-[#B9C0CC]">
                {featuredStory.synopsis}
              </p>

              {featuredProgress && (
                <div className="mt-5 max-w-sm">
                  <div className="flex items-center justify-between text-xs text-[#5D636F] dark:text-[#9AA1AE]">
                    <span className="truncate">
                      Chương {featuredProgress.chapterIndex + 1}/{featuredStory.chapters.length}
                    </span>
                    <span className="tabular-nums font-medium">
                      {Math.round(featuredProgress.scrollPercent)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E6E0] dark:bg-[#262B36]">
                    <div
                      className="h-full rounded-full bg-[#1F4E5F] transition-all duration-200 dark:bg-[#5FA8C0]"
                      style={{
                        width: `${Math.max(4, Math.min(100, featuredProgress.scrollPercent))}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenStory(featuredStory)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#1F4E5F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF] cursor-pointer whitespace-nowrap"
              >
                {featuredProgress ? 'Tiếp tục đọc' : 'Mở đọc ngay'}
              </button>

              <button
                type="button"
                onClick={onGoToAdd}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#D4D4CD] bg-white px-5 py-2.5 text-sm font-medium text-[#17181C] transition-colors hover:bg-[#F1F1EC] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:hover:bg-[#222731] cursor-pointer whitespace-nowrap"
              >
                Nhập truyện .txt
              </button>

              <PWAInstallButton variant="outline" />

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={appDarkMode ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
                className="hidden md:inline-flex min-h-[46px] items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-[#555B66] hover:bg-[#ECECE8] dark:text-[#A0A7B4] dark:hover:bg-[#1E222B] cursor-pointer whitespace-nowrap"
              >
                {appDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{appDarkMode ? 'Nền sáng' : 'Nền tối'}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenStory(featuredStory)}
            className="group relative aspect-[3/4] max-h-[380px] w-full overflow-hidden rounded-2xl bg-[#E7E7E2] text-left shadow-sm dark:bg-[#181B22] lg:col-span-5 lg:aspect-auto lg:h-full lg:max-h-[410px] cursor-pointer"
          >
            <StoryCover
              src={featuredStory.coverUrl}
              title={featuredStory.title}
              author={featuredStory.author}
              toneClass={featuredStory.coverTone}
              className="h-full w-full"
            />
          </button>
        </section>
      )}

      {/* Full-width summary strip below hero split */}
      <section className="mt-8 grid grid-cols-2 gap-4 border-y border-[#E4E4DF] py-5 sm:grid-cols-4 dark:border-[#232833]">
        <div>
          <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Truyện trong máy</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
            {stories.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Tổng số chương</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
            {totalChapters}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Yêu thích</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
            {totalFavorites}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Lưu trữ offline</p>
          <p className="mt-1 text-2xl font-semibold text-[#17181C] dark:text-[#F0EEE9]">
            Sẵn sàng
          </p>
        </div>
      </section>

      {/* Toolbar: Search & Genre Filters */}
      <section className="mt-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {genres.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1F4E5F] text-white dark:bg-[#5FA8C0] dark:text-[#0F1115]'
                      : 'text-[#555B66] hover:bg-[#ECECE7] dark:text-[#A0A7B4] dark:hover:bg-[#1E222B]'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280] dark:text-[#8A92A0]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (onClearInitialSearch && initialSearchQuery) onClearInitialSearch();
              }}
              placeholder="Tìm tên truyện, tác giả, tag..."
              className="h-11 w-full rounded-xl border border-[#DEDED8] bg-white pl-10 pr-4 text-sm text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none focus:ring-2 focus:ring-[#1F4E5F]/15 dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:placeholder:text-[#6E7685] dark:focus:border-[#5FA8C0]"
            />
          </div>
        </div>

        {/* Stories Grid */}
        {filteredStories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E4E4DF] bg-white px-6 py-12 text-center dark:border-[#232833] dark:bg-[#151820]">
            <p className="font-display text-xl font-semibold text-[#17181C] dark:text-[#F0EEE9]">
              Không tìm thấy truyện phù hợp
            </p>
            <p className="mt-2 text-sm text-[#5D636F] dark:text-[#9AA1AE]">
              Thử đổi từ khóa tìm kiếm, chọn thể loại khác hoặc nhập truyện mới từ thiết bị.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {stories.length === 0 && (
                <button
                  type="button"
                  onClick={onRestoreSamples}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4D4CD] px-4 py-2 text-sm font-medium text-[#17181C] hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:text-[#E8E6E1] dark:hover:bg-[#222731] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Khôi phục truyện mẫu</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('Tất cả');
                }}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#1F4E5F] px-5 py-2 text-sm font-medium text-white hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] cursor-pointer"
              >
                Xem toàn bộ kệ sách
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {filteredStories.map((story) => {
              const prog = progressMap[story.id];
              const bmCount = bookmarkCounts[story.id] ?? 0;
              return (
                <article key={story.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenStory(story)}
                    className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#E7E7E2] text-left shadow-sm dark:bg-[#181B22] cursor-pointer"
                  >
                    <StoryCover
                      src={story.coverUrl}
                      title={story.title}
                      author={story.author}
                      toneClass={story.coverTone}
                      className="h-full w-full"
                    />
                  </button>

                  <div className="mt-3.5 flex flex-1 flex-col">
                    <div className="flex items-center gap-1.5 text-xs text-[#5D636F] dark:text-[#9AA1AE]">
                      <span>{story.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{story.chapters.length} chương</span>
                      {bmCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Bookmark className="h-3 w-3" />
                            {bmCount}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story)}
                      className="mt-1 text-left font-display text-lg font-semibold leading-snug text-[#17181C] transition-colors group-hover:text-[#1F4E5F] dark:text-[#F0EEE9] dark:group-hover:text-[#6EB5CC] cursor-pointer line-clamp-2"
                    >
                      {story.title}
                    </button>

                    <p className="mt-0.5 text-xs font-medium text-[#555B66] dark:text-[#A0A7B4]">
                      {story.author}
                    </p>

                    <p className="mt-2 text-[13px] leading-relaxed text-[#5D636F] dark:text-[#9AA1AE] line-clamp-2">
                      {story.synopsis}
                    </p>

                    {prog && (
                      <p className="mt-2 text-xs font-medium text-[#1F4E5F] dark:text-[#6EB5CC] tabular-nums">
                        Đang ở chương {prog.chapterIndex + 1} · {Math.round(prog.scrollPercent)}%
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between border-t border-[#ECECE6] pt-3 dark:border-[#222731]">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(story.id)}
                          aria-label={story.isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                          className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors cursor-pointer ${
                            story.isFavorite
                              ? 'text-[#B34B3F] dark:text-[#E27B6E]'
                              : 'text-[#6D7380] hover:bg-[#EFEFEA] dark:text-[#8E96A4] dark:hover:bg-[#1E222B]'
                          }`}
                        >
                          <Heart
                            className="h-4 w-4"
                            fill={story.isFavorite ? 'currentColor' : 'none'}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => exportStoryAsTxt(story)}
                          aria-label={`Tải ${story.title} định dạng .txt`}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#6D7380] transition-colors hover:bg-[#EFEFEA] hover:text-[#17181C] dark:text-[#8E96A4] dark:hover:bg-[#1E222B] dark:hover:text-[#F0EEE9] cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>

                      {confirmDeleteId === story.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteStory(story.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[34px] rounded-lg bg-[#A93D32] px-2.5 text-xs font-medium text-white cursor-pointer"
                          >
                            Xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[34px] rounded-lg px-2 text-xs text-[#5D636F] dark:text-[#9AA1AE] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          aria-label={`Xóa truyện ${story.title}`}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#6D7380] transition-colors hover:bg-[#F7ECEA] hover:text-[#A93D32] dark:text-[#8E96A4] dark:hover:bg-[#2B1D1B] dark:hover:text-[#E27B6E] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
