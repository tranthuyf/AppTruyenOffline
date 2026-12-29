import { useEffect, useRef, useState } from 'react';
import { Edit3, FileUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { parseUploadedTextIntoChapters } from '../lib/storage';
import type { Chapter, Story } from '../types/story';

interface ImportStoryViewProps {
  stories: Story[];
  editingStory: Story | null;
  onSelectEditStory: (story: Story | null) => void;
  onDeleteStory: (storyId: string) => void;
  onSaveStory: (story: Story) => void;
  onCancel: () => void;
}

const COVER_TONES = [
  { label: 'Mực đêm', value: 'from-[#1F4E5F] to-[#3A6B7A]' },
  { label: 'Rêu cổ', value: 'from-[#4E5E52] to-[#748375]' },
  { label: 'Hổ phách', value: 'from-[#6B4A2E] to-[#946C46]' },
  { label: 'Đá phiến', value: 'from-[#2A3038] to-[#525D6A]' },
  { label: 'Mận chín', value: 'from-[#4E3340] to-[#785364]' },
];

const GENRES = ['Đời thường', 'Kỳ ảo', 'Viễn tưởng', 'Kiếm hiệp', 'Tản văn', 'Trinh thám', 'Lịch sử'];

export function ImportStoryView({
  stories,
  editingStory,
  onSelectEditStory,
  onDeleteStory,
  onSaveStory,
  onCancel,
}: ImportStoryViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState(GENRES[0]);
  const [tagsInput, setTagsInput] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [coverTone, setCoverTone] = useState(COVER_TONES[0].value);
  const [coverUrl, setCoverUrl] = useState<string | undefined>(undefined);
  const [chapters, setChapters] = useState<Chapter[]>([
    { id: `ch-${Date.now()}`, title: 'Chương 1: Mở đầu', content: '' },
  ]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (editingStory) {
      setTitle(editingStory.title);
      setAuthor(editingStory.author);
      setGenre(GENRES.includes(editingStory.genre) ? editingStory.genre : GENRES[0]);
      setTagsInput((editingStory.tags ?? [editingStory.genre]).join(', '));
      setSynopsis(editingStory.synopsis);
      setCoverTone(editingStory.coverTone || COVER_TONES[0].value);
      setCoverUrl(editingStory.coverUrl);
      setChapters(
        editingStory.chapters.length > 0
          ? editingStory.chapters.map((c) => ({ ...c }))
          : [{ id: `ch-${Date.now()}`, title: 'Chương 1', content: '' }]
      );
    } else {
      setTitle('');
      setAuthor('');
      setGenre(GENRES[0]);
      setTagsInput('');
      setSynopsis('');
      setCoverTone(COVER_TONES[0].value);
      setCoverUrl(undefined);
      setChapters([{ id: `ch-${Date.now()}`, title: 'Chương 1: Mở đầu', content: '' }]);
    }
  }, [editingStory]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text) as Partial<Story>;
        if (!parsed.title || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
          setErrorMessage('File JSON cần có trường "title" và danh sách "chapters".');
          return;
        }
        setTitle(parsed.title);
        setAuthor(parsed.author ?? '');
        setGenre(parsed.genre ?? GENRES[0]);
        setTagsInput((parsed.tags ?? [parsed.genre ?? GENRES[0]]).join(', '));
        setSynopsis(parsed.synopsis ?? '');
        setChapters(
          parsed.chapters.map((ch, idx) => ({
            id: ch.id || `ch-${Date.now()}-${idx + 1}`,
            title: ch.title || `Chương ${idx + 1}`,
            content: ch.content || '',
          }))
        );
        setStatusMessage(`Đã đọc ${parsed.chapters.length} chương từ ${file.name}.`);
      } else {
        const baseName = file.name.replace(/\.(txt|md|markdown)$/i, '').replace(/[_-]+/g, ' ').trim();
        if (!title) setTitle(baseName);
        const splitChapters = parseUploadedTextIntoChapters(text, baseName);
        setChapters(splitChapters);
        setStatusMessage(`Đã tách tự động thành ${splitChapters.length} chương từ ${file.name}.`);
      }
    } catch {
      setErrorMessage('Không đọc được nội dung file. Vui lòng chọn tệp UTF-8 (.txt, .md hoặc .json).');
    } finally {
      e.target.value = '';
    }
  };

  const addChapter = () => {
    setChapters((prev) => [
      ...prev,
      { id: `ch-${Date.now()}-${prev.length + 1}`, title: `Chương ${prev.length + 1}`, content: '' },
    ]);
  };

  const updateChapter = (index: number, field: 'title' | 'content', value: string) => {
    setChapters((prev) =>
      prev.map((ch, idx) => (idx === index ? { ...ch, [field]: value } : ch))
    );
  };

  const removeChapter = (index: number) => {
    if (chapters.length <= 1) return;
    setChapters((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanTitle = title.trim();
    const validChapters = chapters
      .map((ch, idx) => ({
        ...ch,
        title: ch.title.trim() || `Chương ${idx + 1}`,
        content: ch.content.trim(),
      }))
      .filter((ch) => ch.content.length > 0);

    if (!cleanTitle) {
      setErrorMessage('Vui lòng nhập tên truyện.');
      return;
    }
    if (validChapters.length === 0) {
      setErrorMessage('Vui lòng nhập nội dung cho ít nhất một chương.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const nextStory: Story = {
      id: editingStory?.id ?? `story-${Date.now()}`,
      title: cleanTitle,
      author: author.trim() || 'Chưa rõ tác giả',
      genre,
      tags: parsedTags.length > 0 ? Array.from(new Set(parsedTags)) : [genre],
      synopsis:
        synopsis.trim() || validChapters[0].content.slice(0, 140).replace(/\s+/g, ' ') + '...',
      coverTone,
      coverUrl,
      chapters: validChapters,
      isSample: editingStory?.isSample ?? false,
      isFavorite: editingStory?.isFavorite ?? false,
      updatedAt: Date.now(),
    };

    onSaveStory(nextStory);
    setStatusMessage(
      editingStory
        ? `Đã cập nhật "${nextStory.title}".`
        : `Đã đăng "${nextStory.title}" vào thư viện offline.`
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="flex flex-col gap-4 border-b border-[#E4E4DF] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#232833]">
        <div>
          <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
            Quản lý truyện đã đăng · IndexedDB offline
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#17181C] dark:text-[#F0EEE9]">
            {editingStory ? `Chỉnh sửa: ${editingStory.title}` : 'Thêm & quản lý truyện'}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#555B66] dark:text-[#A0A7B4]">
            Tạo truyện mới với tiêu đề riêng cho từng chương, nhập file <span className="font-medium">.txt/.md/.json</span>, hoặc chọn một truyện đã đăng để sửa và xóa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {editingStory && (
            <button
              type="button"
              onClick={() => onSelectEditStory(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4D4CD] bg-white px-4 text-sm font-medium text-[#17181C] hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Tạo truyện mới</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.markdown,.json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1F4E5F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF] cursor-pointer whitespace-nowrap"
          >
            <FileUp className="h-4 w-4" />
            <span>Nhập file .txt/.md</span>
          </button>
        </div>
      </div>

      {/* Published Stories List for Quick Edit / Delete */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#17181C] dark:text-[#F0EEE9]">
            Truyện đã đăng trong máy ({stories.length})
          </h2>
          <p className="text-xs text-[#666C78] dark:text-[#8E96A4]">
            Chọn Sửa để cập nhật tiêu đề chương, nội dung hoặc thẻ tag
          </p>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {stories.map((story) => {
            const isSelected = editingStory?.id === story.id;
            return (
              <div
                key={story.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? 'border-[#1F4E5F] bg-[#EDF5F7] dark:border-[#5FA8C0] dark:bg-[#14252C]'
                    : 'border-[#E4E4DF] bg-white dark:border-[#232833] dark:bg-[#151820]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-semibold text-[#17181C] truncate dark:text-[#F0EEE9]">
                    {story.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5D636F] truncate dark:text-[#9AA1AE] tabular-nums">
                    {story.author} · {story.genre} · {story.chapters.length} chương
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectEditStory(story)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4D4CD] bg-white px-2.5 text-xs font-semibold text-[#17181C] hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#1E222B] dark:text-[#E8E6E1] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Sửa</span>
                  </button>

                  {confirmDeleteId === story.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteStory(story.id);
                          setConfirmDeleteId(null);
                          if (editingStory?.id === story.id) onSelectEditStory(null);
                        }}
                        className="min-h-[36px] rounded-lg bg-[#A93D32] px-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Xóa
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-1.5 text-xs text-[#5D636F] cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(story.id)}
                      aria-label={`Xóa truyện ${story.title}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#6D7380] hover:bg-[#F7ECEA] hover:text-[#A93D32] dark:text-[#8E96A4] dark:hover:bg-[#2B1D1B] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {statusMessage && (
        <div className="mt-5 rounded-xl border border-[#B8D2DA] bg-[#EDF5F7] px-4 py-3 text-sm text-[#1F4E5F] dark:border-[#2B4E5C] dark:bg-[#14252C] dark:text-[#9FD3E4]">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mt-5 rounded-xl border border-[#E6C0BC] bg-[#FAEFEE] px-4 py-3 text-sm text-[#9B3328] dark:border-[#5D322E] dark:bg-[#2B1A18] dark:text-[#F09D94]">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 border-t border-[#E4E4DF] pt-6 dark:border-[#232833]">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="story-title" className="mb-1.5 block text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Tên truyện
            </label>
            <input
              id="story-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Gió Qua Đồi Chè"
              className="h-11 w-full rounded-xl border border-[#DEDED8] bg-white px-3.5 text-sm text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1]"
            />
          </div>

          <div>
            <label htmlFor="story-author" className="mb-1.5 block text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Tác giả
            </label>
            <input
              id="story-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Tên tác giả hoặc bút danh"
              className="h-11 w-full rounded-xl border border-[#DEDED8] bg-white px-3.5 text-sm text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="story-genre" className="mb-1.5 block text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Thể loại
            </label>
            <select
              id="story-genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#DEDED8] bg-white px-3.5 text-sm text-[#17181C] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1]"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="story-tags" className="mb-1.5 block text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Thẻ tag (ngăn cách bằng dấu phẩy)
            </label>
            <input
              id="story-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Ví dụ: Kỳ ảo, Chữa lành, Hoàn thành"
              className="h-11 w-full rounded-xl border border-[#DEDED8] bg-white px-3.5 text-sm text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="story-synopsis" className="mb-1.5 block text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Mô tả / Giới thiệu truyện
            </label>
            <textarea
              id="story-synopsis"
              rows={2}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="Tóm tắt nội dung hiển thị trên trang chi tiết truyện..."
              className="w-full rounded-xl border border-[#DEDED8] bg-white p-3.5 text-sm leading-relaxed text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#181B22] dark:text-[#E8E6E1]"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">
              Màu bìa đại diện
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {COVER_TONES.map((tone) => {
                const selected = coverTone === tone.value;
                return (
                  <button
                    key={tone.value}
                    type="button"
                    aria-label={tone.label}
                    onClick={() => {
                      setCoverTone(tone.value);
                      if (!editingStory?.coverUrl) setCoverUrl(undefined);
                    }}
                    className={`h-9 w-9 rounded-full bg-gradient-to-br transition-transform cursor-pointer ${tone.value} ${
                      selected
                        ? 'ring-2 ring-[#1F4E5F] ring-offset-2 scale-105 dark:ring-[#5FA8C0] dark:ring-offset-[#0F1115]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Chapters with explicit titles */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#17181C] dark:text-[#F0EEE9] tabular-nums">
              Danh sách chương ({chapters.length})
            </h2>
            <button
              type="button"
              onClick={addChapter}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4D4CD] bg-white px-3.5 text-xs font-semibold text-[#17181C] hover:bg-[#F2F2EE] dark:border-[#2E3442] dark:bg-[#181B22] dark:text-[#E8E6E1] dark:hover:bg-[#222731] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm chương</span>
            </button>
          </div>

          {chapters.map((ch, idx) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-[#E4E4DF] bg-white p-4 sm:p-5 dark:border-[#232833] dark:bg-[#151820]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
                    Tiêu đề chương {idx + 1}
                  </label>
                  <input
                    type="text"
                    value={ch.title}
                    onChange={(e) => updateChapter(idx, 'title', e.target.value)}
                    placeholder={`Ví dụ: Chương ${idx + 1}: Gặp lại người cũ`}
                    className="h-10 w-full rounded-lg border border-[#E4E4DF] bg-[#F8F8F6] px-3 text-sm font-medium text-[#17181C] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#0F1115] dark:text-[#E8E6E1]"
                  />
                </div>
                {chapters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeChapter(idx)}
                    aria-label="Xóa chương"
                    className="mt-5 flex min-h-[40px] min-w-[40px] items-center justify-center self-end rounded-lg text-[#6D7380] hover:bg-[#F7ECEA] hover:text-[#A93D32] dark:text-[#8E96A4] dark:hover:bg-[#2B1D1B] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <label className="mt-3 mb-1 block text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
                Nội dung chương {idx + 1}
              </label>
              <textarea
                rows={6}
                value={ch.content}
                onChange={(e) => updateChapter(idx, 'content', e.target.value)}
                placeholder="Dán hoặc gõ nội dung chương tại đây..."
                className="w-full rounded-xl border border-[#E4E4DF] bg-[#F8F8F6] p-3.5 text-sm leading-relaxed text-[#17181C] placeholder:text-[#7B818E] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#0F1115] dark:text-[#E8E6E1]"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E4E4DF] pt-6 dark:border-[#232833]">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] rounded-xl px-5 text-sm font-medium text-[#555B66] hover:bg-[#ECECE7] dark:text-[#A0A7B4] dark:hover:bg-[#1E222B] cursor-pointer"
          >
            Quay lại
          </button>
          <button
            type="submit"
            className="min-h-[46px] rounded-xl bg-[#1F4E5F] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] dark:hover:bg-[#77B9CF] cursor-pointer"
          >
            {editingStory ? 'Lưu thay đổi' : 'Đăng truyện vào thư viện'}
          </button>
        </div>
      </form>
    </div>
  );
}
