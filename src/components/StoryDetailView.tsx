import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Download,
  Edit3,
  Heart,
  Trash2,
} from 'lucide-react';
import { estimateReadingMinutes, exportStoryAsTxt } from '../lib/storage';
import type { ReadingProgress, Story } from '../types/story';
import { StoryCover } from './StoryCover';

interface StoryDetailViewProps {
  story: Story;
  progress?: ReadingProgress;
  bookmarkCount: number;
  onBack: () => void;
  onReadChapter: (chapterIndex: number) => void;
  onToggleFavorite: () => void;
  onEditStory: () => void;
  onDeleteStory: () => void;
  onSelectTag?: (tag: string) => void;
}

export function StoryDetailView({
  story,
  progress,
  bookmarkCount,
  onBack,
  onReadChapter,
  onToggleFavorite,
  onEditStory,
  onDeleteStory,
  onSelectTag,
}: StoryDetailViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tags = story.tags && story.tags.length > 0 ? story.tags : [story.genre];
  const readingMinutes = estimateReadingMinutes(story);
  const resumeIndex =
    progress && progress.chapterIndex < story.chapters.length ? progress.chapterIndex : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-[#454A54] transition-colors hover:bg-[#ECECE7] dark:text-[#C5CAD3] dark:hover:bg-[#1E222B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại thư viện</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEditStory}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4D4CD] bg-white px-3.5 text-xs font-semibold text-[#17181C] transition-colors hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:hover:bg-[#222731] cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Sửa truyện</span>
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onDeleteStory}
                className="min-h-[40px] rounded-xl bg-[#A93D32] px-3.5 text-xs font-semibold text-white cursor-pointer"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[40px] rounded-xl px-2.5 text-xs text-[#5D636F] dark:text-[#9AA1AE] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Xóa truyện ${story.title}`}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#E6D0CD] bg-white px-3 text-xs font-medium text-[#A93D32] transition-colors hover:bg-[#FAEFEE] dark:border-[#4B2C28] dark:bg-[#181B22] dark:text-[#E27B6E] dark:hover:bg-[#2B1D1B] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Book Cover + Basic Info */}
      <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
        <div className="mx-auto w-full max-w-[260px] md:col-span-4 md:mx-0 md:max-w-none">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#E7E7E2] shadow-md dark:bg-[#181B22]">
            <StoryCover
              src={story.coverUrl}
              title={story.title}
              author={story.author}
              toneClass={story.coverTone}
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="flex flex-col md:col-span-8">
          <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
            {story.genre}
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{story.chapters.length} chương</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">~{readingMinutes} phút đọc</span>
            {bookmarkCount > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{bookmarkCount} dấu trang</span>
              </>
            )}
          </p>

          <h1
            className="mt-2 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-tight text-[#17181C] dark:text-[#F0EEE9]"
            style={{ textWrap: 'balance' }}
          >
            {story.title}
          </h1>

          <p className="mt-2 text-sm font-medium text-[#454A54] dark:text-[#C5CAD3]">
            Tác giả: <span className="text-[#17181C] dark:text-[#F0EEE9]">{story.author}</span>
          </p>

          {/* Interactive tags */}
          <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Thẻ tag truyện">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className="min-h-[30px] rounded-lg border border-[#DCDCD5] bg-white px-2.5 py-1 text-xs font-medium text-[#454A54] transition-colors hover:border-[#1F4E5F] hover:text-[#1F4E5F] dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#C5CAD3] dark:hover:border-[#6EB5CC] dark:hover:text-[#6EB5CC] cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>

          {/* Description / Synopsis */}
          <div className="mt-6 border-t border-[#E4E4DF] pt-5 dark:border-[#232833]">
            <h2 className="text-xs font-semibold text-[#5D636F] dark:text-[#9AA1AE]">
              Mô tả nội dung
            </h2>
            <p className="mt-2 text-[15px] leading-[1.75] text-[#3E434D] dark:text-[#C1C7D2]">
              {story.synopsis}
            </p>
          </div>

          {progress && (
            <div className="mt-5 max-w-sm">
              <div className="flex items-center justify-between text-xs text-[#5D636F] dark:text-[#9AA1AE]">
                <span className="truncate">
                  Đang đọc: Chương {progress.chapterIndex + 1}/{story.chapters.length}
                </span>
                <span className="tabular-nums font-medium">{Math.round(progress.scrollPercent)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E6E0] dark:bg-[#262B36]">
                <div
                  className="h-full rounded-full bg-[#1F4E5F] dark:bg-[#5FA8C0]"
                  style={{ width: `${Math.max(4, Math.min(100, progress.scrollPercent))}%` }}
                />
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onReadChapter(resumeIndex)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1F4E5F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>{progress ? `Đọc tiếp chương ${resumeIndex + 1}` : 'Bắt đầu đọc'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleFavorite}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                story.isFavorite
                  ? 'border-[#DFB3AD] bg-[#FBEEEC] text-[#A93D32] dark:border-[#633630] dark:bg-[#2B1D1B] dark:text-[#E27B6E]'
                  : 'border-[#D4D4CD] bg-white text-[#17181C] hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:hover:bg-[#222731]'
              }`}
            >
              <Heart className="h-4 w-4" fill={story.isFavorite ? 'currentColor' : 'none'} />
              <span>{story.isFavorite ? 'Đã thích' : 'Yêu thích'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportStoryAsTxt(story)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#D4D4CD] bg-white px-4 py-2.5 text-sm font-medium text-[#17181C] transition-colors hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:hover:bg-[#222731] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Tải .txt</span>
            </button>
          </div>
        </div>
      </section>

      {/* Chapter List Section */}
      <section className="mt-10 border-t border-[#E4E4DF] pt-8 dark:border-[#232833]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#17181C] dark:text-[#F0EEE9]">
            Danh sách chương ({story.chapters.length})
          </h2>
          <button
            type="button"
            onClick={onEditStory}
            className="text-xs font-semibold text-[#1F4E5F] hover:underline dark:text-[#6EB5CC] cursor-pointer"
          >
            Thêm hoặc sửa chương
          </button>
        </div>

        <ul className="mt-4 divide-y divide-[#ECECE6] rounded-2xl border border-[#E4E4DF] bg-white overflow-hidden dark:divide-[#232833] dark:border-[#232833] dark:bg-[#151820]">
          {story.chapters.map((chapter, idx) => {
            const isCurrent = progress?.chapterIndex === idx;
            const wordCount = chapter.content.trim().split(/\s+/).filter(Boolean).length;
            return (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => onReadChapter(idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#F4F4F0] dark:hover:bg-[#1D212B] cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent
                          ? 'text-[#1F4E5F] dark:text-[#6EB5CC]'
                          : 'text-[#17181C] dark:text-[#F0EEE9]'
                      }`}
                    >
                      {idx + 1}. {chapter.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#666C78] dark:text-[#8E96A4] tabular-nums">
                      {wordCount} từ
                      {isCurrent && progress && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Đang đọc ({Math.round(progress.scrollPercent)}%)</span>
                        </>
                      )}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#8A919E]" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
