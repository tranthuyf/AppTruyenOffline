import { useState } from 'react';
import { Check, Edit3, Mail, MapPin, Smartphone } from 'lucide-react';
import type { AuthorProfile } from '../types/story';

interface ProjectAuthorViewProps {
  profile: AuthorProfile;
  storyCount: number;
  chapterCount: number;
  bookmarkCount: number;
  onSaveProfile: (next: AuthorProfile) => void;
  onGoToExport: () => void;
}

const BANNER_URL = '/src/assets/images/author_workspace_banner_1798532351255.jpg';

const TECH_STACK = [
  { name: 'Ứng dụng Android gốc', detail: 'Kotlin 2.0, Java 17, Material Components 3, ViewBinding (app/src/main/)' },
  { name: 'Lưu trữ offline Android', detail: 'SQLiteOpenHelper (Java) & SharedPreferences (Kotlin)' },
  { name: 'Bản xem trước Web / PWA', detail: 'React 19, TypeScript, Tailwind CSS v4, IndexedDB, Workbox' },
  { name: 'Đóng gói APK', detail: 'Gradle Kotlin DSL 8.9 trên Android Studio / GitHub Actions' },
];

const ROADMAP = [
  {
    phase: '01. Phiên bản hiện tại',
    desc: 'Thư viện truyện offline, nhập/xuất .txt/.md/.json, tùy chỉnh nền đọc/phông chữ/giãn dòng/độ ấm mắt, dấu trang và hướng dẫn xuất APK.',
  },
  {
    phase: '02. Đang hướng tới',
    desc: 'Hỗ trợ nhập trực tiếp file sách .epub, đồng bộ sao lưu toàn bộ thư viện thành một gói ZIP và tùy chọn nghe đọc bằng giọng nói thiết bị (TTS).',
  },
  {
    phase: '03. Mở rộng lâu dài',
    desc: 'Tối ưu chuyển trang bằng phím âm lượng Android, thống kê thói quen đọc cá nhân và tùy chỉnh bảng màu riêng do người dùng tự phối.',
  },
];

export function ProjectAuthorView({
  profile,
  storyCount,
  chapterCount,
  bookmarkCount,
  onSaveProfile,
  onGoToExport,
}: ProjectAuthorViewProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AuthorProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Editorial Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1F4E5F]">
        <div className="aspect-[16/7] max-h-[340px] w-full">
          {!bannerError ? (
            <img
              src={BANNER_URL}
              alt="Không gian viết và đọc sách tối giản của dự án Mực Đêm"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#1F4E5F] to-[#345C6B]" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <p className="text-xs font-medium text-white/80">
            Thông tin tác giả &amp; dự án · Phiên bản {profile.projectVersion} · Giấy phép {profile.license}
          </p>
          <h1
            className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Mực Đêm — Đọc truyện offline dành cho Android
          </h1>
        </div>
      </section>

      {/* Main 2-column layout: Author Profile + Project Overview */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Author Information Column */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E4E4DF] bg-white p-6 dark:border-[#232833] dark:bg-[#151820]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
                  Thông tin tác giả
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#17181C] dark:text-[#F0EEE9]">
                  {profile.fullName}
                </h2>
                <p className="mt-0.5 text-sm text-[#1F4E5F] dark:text-[#6EB5CC]">
                  {profile.role}
                </p>
              </div>
              {!editing && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(profile);
                    setEditing(true);
                  }}
                  aria-label="Chỉnh sửa thông tin tác giả"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D8D8D1] px-3 text-xs font-medium text-[#454A54] hover:bg-[#F2F2EE] dark:border-[#2D3340] dark:text-[#C5CAD3] dark:hover:bg-[#222731] cursor-pointer shrink-0"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
              )}
            </div>

            {savedNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#EDF5F7] px-3 py-2 text-xs font-medium text-[#1F4E5F] dark:bg-[#14252C] dark:text-[#9FD3E4]">
                <Check className="h-4 w-4" />
                <span>Đã lưu thông tin tác giả trên thiết bị.</span>
              </div>
            )}

            {editing ? (
              <form onSubmit={handleSave} className="mt-5 space-y-3.5">
                <Field
                  label="Họ và tên tác giả"
                  value={draft.fullName}
                  onChange={(v) => setDraft({ ...draft, fullName: v })}
                />
                <Field
                  label="MSSV"
                  value={draft.studentId}
                  onChange={(v) => setDraft({ ...draft, studentId: v })}
                />
                <Field
                  label="Lớp"
                  value={draft.className}
                  onChange={(v) => setDraft({ ...draft, className: v })}
                />
                <Field
                  label="Học phần"
                  value={draft.courseName}
                  onChange={(v) => setDraft({ ...draft, courseName: v })}
                />
                <Field
                  label="Vai trò"
                  value={draft.role}
                  onChange={(v) => setDraft({ ...draft, role: v })}
                />
                <Field
                  label="Email liên hệ"
                  value={draft.email}
                  onChange={(v) => setDraft({ ...draft, email: v })}
                />
                <Field
                  label="Liên kết GitHub"
                  value={draft.githubUrl}
                  onChange={(v) => setDraft({ ...draft, githubUrl: v })}
                />
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
                    Giới thiệu ngắn
                  </label>
                  <textarea
                    rows={3}
                    value={draft.bio}
                    onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                    className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] p-3 text-sm text-[#17181C] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#0F1115] dark:text-[#E8E6E1]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="min-h-[42px] rounded-xl px-4 text-sm font-medium text-[#5D636F] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-[#1F4E5F] px-5 text-sm font-semibold text-white hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] cursor-pointer"
                  >
                    Lưu hồ sơ
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="mt-4 text-sm leading-[1.7] text-[#4A505C] dark:text-[#B9C0CC]">
                  {profile.bio}
                </p>

                <dl className="mt-6 space-y-3 border-t border-[#ECECE6] pt-5 text-sm dark:border-[#232833]">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5D636F] dark:text-[#9AA1AE] shrink-0">MSSV</dt>
                    <dd className="font-mono font-semibold text-[#17181C] dark:text-[#F0EEE9]">
                      {profile.studentId}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5D636F] dark:text-[#9AA1AE] shrink-0">Lớp</dt>
                    <dd className="font-mono font-semibold text-[#17181C] dark:text-[#F0EEE9]">
                      {profile.className}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[#5D636F] dark:text-[#9AA1AE] shrink-0">Học phần</dt>
                    <dd className="text-right font-medium text-[#17181C] dark:text-[#F0EEE9]">
                      {profile.courseName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="inline-flex items-center gap-1.5 text-[#5D636F] dark:text-[#9AA1AE] shrink-0">
                      <MapPin className="h-3.5 w-3.5" />
                      Khu vực
                    </dt>
                    <dd className="font-medium text-[#17181C] dark:text-[#F0EEE9]">{profile.location}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="inline-flex items-center gap-1.5 text-[#5D636F] dark:text-[#9AA1AE] shrink-0">
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </dt>
                    <dd className="truncate font-medium text-[#17181C] dark:text-[#F0EEE9]">
                      {profile.email}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5D636F] dark:text-[#9AA1AE] shrink-0">Mã nguồn</dt>
                    <dd className="truncate font-mono text-xs text-[#1F4E5F] dark:text-[#6EB5CC]">
                      {profile.githubUrl}
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-xs leading-relaxed text-[#6B7280] dark:text-[#8E96A4]">
                  Bạn có thể chỉnh sửa trực tiếp thông tin tác giả, MSSV, lớp, học phần và đường dẫn GitHub ngay trên trang này.
                </p>
              </>
            )}
          </div>

          {/* Local library snapshot */}
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#E4E4DF] pt-5 dark:border-[#232833]">
            <div>
              <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Truyện</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
                {storyCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Chương</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
                {chapterCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">Dấu trang</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[#17181C] dark:text-[#F0EEE9]">
                {bookmarkCount}
              </p>
            </div>
          </div>
        </section>

        {/* Project Overview Column */}
        <section className="space-y-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
              Thông tin sơ bộ về dự án
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#17181C] dark:text-[#F0EEE9]">
              Mục tiêu và định hướng thiết kế
            </h2>
            <p className="mt-3 text-[15px] leading-[1.75] text-[#454A54] dark:text-[#B9C0CC]">
              <strong>Mực Đêm</strong> được xây dựng như một trình đọc truyện gọn nhẹ, không quảng cáo và hoạt động hoàn toàn ngoại tuyến. Toàn bộ nội dung truyện, dấu trang và thiết lập cá nhân đều lưu trực tiếp trên bộ nhớ thiết bị người dùng. Mã nguồn được tổ chức chuẩn để có thể đưa lên GitHub và đóng gói thành ứng dụng Android (<span className="font-mono text-[13px]">.apk</span>) qua Android Studio hoặc GitHub Actions.
            </p>
          </div>

          <div className="border-t border-[#E4E4DF] pt-6 dark:border-[#232833]">
            <h3 className="text-base font-semibold text-[#17181C] dark:text-[#F0EEE9]">
              Kiến trúc kỹ thuật
            </h3>
            <dl className="mt-4 divide-y divide-[#ECECE6] dark:divide-[#222731]">
              {TECH_STACK.map((item) => (
                <div key={item.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <dt className="text-sm font-medium text-[#17181C] dark:text-[#F0EEE9] shrink-0">
                    {item.name}
                  </dt>
                  <dd className="text-sm text-[#555B66] sm:text-right dark:text-[#A0A7B4]">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border-t border-[#E4E4DF] pt-6 dark:border-[#232833]">
            <h3 className="text-base font-semibold text-[#17181C] dark:text-[#F0EEE9]">
              Lộ trình phát triển
            </h3>
            <div className="mt-4 space-y-4">
              {ROADMAP.map((item) => (
                <div key={item.phase}>
                  <p className="text-sm font-semibold text-[#1F4E5F] dark:text-[#6EB5CC]">
                    {item.phase}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A505C] dark:text-[#B9C0CC]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4DF] pt-6 dark:border-[#232833]">
            <p className="text-sm text-[#555B66] dark:text-[#A0A7B4]">
              Đã sẵn sàng cấu hình Capacitor và GitHub Actions để xuất file APK.
            </p>
            <button
              type="button"
              onClick={onGoToExport}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1F4E5F] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#173D4B] dark:bg-[#5FA8C0] dark:text-[#0F1115] cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="h-4 w-4" />
              <span>Xem hướng dẫn xuất APK</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function Field({ label, value, onChange }: FieldProps) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-3 text-sm text-[#17181C] focus:border-[#1F4E5F] focus:outline-none dark:border-[#2B313E] dark:bg-[#0F1115] dark:text-[#E8E6E1]"
      />
    </div>
  );
}
