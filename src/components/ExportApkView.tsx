import { useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface CodeBlockProps {
  id: string;
  title: string;
  code: string;
  copiedId: string | null;
  onCopy: (id: string, code: string) => void;
}

function CodeBlock({ id, title, code, copiedId, onCopy }: CodeBlockProps) {
  const isCopied = copiedId === id;
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white dark:border-[#232833] dark:bg-[#151820]">
      <div className="flex items-center justify-between border-b border-[#ECECE6] px-4 py-2.5 dark:border-[#232833]">
        <span className="text-xs font-semibold text-[#454A54] dark:text-[#C5CAD3]">{title}</span>
        <button
          type="button"
          onClick={() => onCopy(id, code)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#1F4E5F] hover:bg-[#EDF5F7] dark:text-[#6EB5CC] dark:hover:bg-[#1B2B33] cursor-pointer"
        >
          {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{isCopied ? 'Đã sao chép' : 'Sao chép'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#F4F4F0] p-4 font-mono text-xs leading-relaxed text-[#22252B] dark:bg-[#0C0E12] dark:text-[#D5DAE3]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const INCLUDED_FILES = [
  { file: 'settings.gradle.kts & build.gradle.kts', desc: 'Cấu hình Gradle Kotlin DSL (AGP 8.7.2, Kotlin 2.0.21, Gradle 8.9)' },
  { file: 'app/build.gradle.kts & AndroidManifest.xml', desc: 'Module ứng dụng Android (com.mucdem.reader, compileSdk 35, minSdk 24, Java 17, ViewBinding)' },
  { file: 'app/src/main/java/.../data/*.java', desc: 'SQLiteOpenHelper (StoryDatabaseHelper.java) & trình nhập .txt/.md (StoryFileImporter.java)' },
  { file: 'app/src/main/java/.../ui/*.kt', desc: 'MainActivity, ReaderActivity, AddStoryActivity, AboutActivity & StoryAdapter bằng Kotlin' },
  { file: 'app/src/main/res/layout/*.xml', desc: 'Toàn bộ giao diện Material 3: thư viện, trình đọc, bottom sheet tùy chỉnh, tác giả & dự án' },
  { file: '.github/workflows/build-android-apk.yml', desc: 'Workflow GitHub Actions tự build APK trực tiếp bằng Gradle 8.9 & Java 17' },
];

const GIT_PUSH_CMD = `git init
git add .
git commit -m "Ma nguon Android Kotlin + Java Muc Dem"
git branch -M main
git remote add origin https://github.com/<ten-cua-ban>/<ten-repo>.git
git push -u origin main`;

const ANDROID_STUDIO_CMD = `# Sau khi clone hoặc mở thư mục gốc bằng Android Studio:
# 1. File -> Open -> chọn thư mục chứa settings.gradle.kts
# 2. Chờ Sync Project with Gradle Files hoàn tất
# 3. Build -> Build Bundle(s) / APK(s) -> Build APK(s)

# File APK xuất ra tại:
app/build/outputs/apk/debug/app-debug.apk`;

const GRADLE_CLI_CMD = `# Build bằng dòng lệnh (cần Java 17 + Android SDK):
gradle :app:assembleDebug --no-daemon`;

export function ExportApkView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard fallback ignored if blocked in iframe
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="border-b border-[#E4E4DF] pb-6 dark:border-[#232833]">
        <p className="text-xs font-medium text-[#5D636F] dark:text-[#9AA1AE]">
          Kotlin · Java · SQLite · Android Studio
        </p>
        <h1
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#17181C] dark:text-[#F0EEE9]"
          style={{ textWrap: 'balance' }}
        >
          Mã nguồn Android gốc &amp; hướng dẫn build APK
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#555B66] dark:text-[#A0A7B4]">
          Kho mã đã có sẵn dự án <strong>Android Studio hoàn chỉnh</strong> viết bằng <strong>Kotlin &amp; Java</strong> trong thư mục <code className="rounded bg-[#ECECE7] px-1.5 py-0.5 font-mono text-xs dark:bg-[#1E222B]">app/src/main/</code> (dùng SQLite cục bộ, Material 3 XML và ViewBinding), đồng thời giữ nguyên bản xem trước web này để bạn thử nhanh.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="solid" />
          <span className="text-xs text-[#5D636F] dark:text-[#9AA1AE]">
            Có thể cài bản PWA trên điện thoại hoặc mở thư mục gốc trong Android Studio để xuất file .apk gốc.
          </span>
        </div>
      </div>

      {/* Included files checklist */}
      <section className="mt-8">
        <h2 className="text-base font-semibold text-[#17181C] dark:text-[#F0EEE9]">
          Cấu trúc mã nguồn Android đã tạo sẵn
        </h2>
        <ul className="mt-4 divide-y divide-[#ECECE6] border-y border-[#E4E4DF] dark:divide-[#222731] dark:border-[#232833]">
          {INCLUDED_FILES.map((item) => (
            <li key={item.file} className="flex items-start gap-3 py-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4E5F] dark:text-[#6EB5CC]" />
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#17181C] dark:text-[#F0EEE9]">
                  {item.file}
                </p>
                <p className="mt-0.5 text-sm text-[#555B66] dark:text-[#A0A7B4]">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Step 1: GitHub */}
      <section className="mt-8 space-y-3">
        <h2 className="font-display text-xl font-semibold text-[#17181C] dark:text-[#F0EEE9]">
          01. Đưa mã nguồn lên GitHub
        </h2>
        <p className="text-sm leading-relaxed text-[#555B66] dark:text-[#A0A7B4]">
          Đồng bộ kho mã từ AI Studio sang GitHub hoặc chạy các lệnh sau tại thư mục dự án:
        </p>
        <CodeBlock
          id="git"
          title="Terminal — Push lên GitHub"
          code={GIT_PUSH_CMD}
          copiedId={copiedId}
          onCopy={(id, code) => void handleCopy(id, code)}
        />
      </section>

      {/* Step 2: Android Studio */}
      <section className="mt-8 space-y-3">
        <h2 className="font-display text-xl font-semibold text-[#17181C] dark:text-[#F0EEE9]">
          02. Mở và xuất APK bằng Android Studio
        </h2>
        <p className="text-sm leading-relaxed text-[#555B66] dark:text-[#A0A7B4]">
          Mở trực tiếp thư mục gốc dự án bằng <strong>Android Studio</strong> (hỗ trợ Java 17 và Gradle 8.9):
        </p>
        <CodeBlock
          id="studio"
          title="Các bước trong Android Studio"
          code={ANDROID_STUDIO_CMD}
          copiedId={copiedId}
          onCopy={(id, code) => void handleCopy(id, code)}
        />
        <CodeBlock
          id="cli"
          title="Hoặc build bằng dòng lệnh Gradle"
          code={GRADLE_CLI_CMD}
          copiedId={copiedId}
          onCopy={(id, code) => void handleCopy(id, code)}
        />
      </section>

      {/* Step 3: GitHub Actions */}
      <section className="mt-8 space-y-3 pb-4">
        <h2 className="font-display text-xl font-semibold text-[#17181C] dark:text-[#F0EEE9]">
          03. Tự động build APK trên GitHub Actions
        </h2>
        <ol className="space-y-2 text-sm leading-relaxed text-[#454A54] dark:text-[#B9C0CC]">
          <li>1. Sau khi đẩy mã nguồn lên nhánh <strong>main</strong> trên GitHub, mở tab <strong>Actions</strong>.</li>
          <li>2. Chọn workflow <strong>Build Android APK (Kotlin + Java)</strong>.</li>
          <li>3. Khi hoàn tất, tải artifact <strong>muc-dem-native-debug-apk</strong> về giải nén để nhận file <strong>app-debug.apk</strong>.</li>
        </ol>
      </section>
    </div>
  );
}
