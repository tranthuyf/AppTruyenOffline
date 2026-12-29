# Mực Đêm — Ứng dụng đọc truyện offline trên Android

<p align="center">
  <img src="public/pwa-192x192.png" alt="Biểu tượng ứng dụng Mực Đêm" width="96" />
</p>

## 1. Giới thiệu dự án

- **Tên ứng dụng:** **Mực Đêm**
- **Ý tưởng:** Xây dựng một ứng dụng đọc truyện chữ **hoạt động hoàn toàn offline** trên Android, giúp người đọc có thể mang theo và đọc truyện mọi lúc mọi nơi mà không phụ thuộc vào kết nối mạng hay bị gián đoạn bởi quảng cáo. Ứng dụng hướng đến cảm giác đọc êm mắt, gần gũi như trang sách giấy với khả năng tùy biến giao diện đọc linh hoạt và quản lý truyện cá nhân trực tiếp trên thiết bị.
- **Nền tảng & công nghệ:**
  - **Mã nguồn Android gốc** (`app/src/main/`): **Kotlin + Java**, giao diện **Material Components 3 + ViewBinding**, lưu trữ cục bộ bằng **SQLite** và **SharedPreferences**, mở và build trực tiếp bằng **Android Studio**.
  - **Bản xem trước Web / PWA** (`src/`): **React + TypeScript + Tailwind CSS**, lưu offline bằng **IndexedDB** để trải nghiệm nhanh trên trình duyệt.
- **Phiên bản hiện tại:** `1.2.0`
- **Nhật ký phát triển chi tiết:** Xem tại [`nhatky.md`](nhatky.md).

---

## 2. Thông tin tác giả

| Thông tin | Chi tiết |
| --- | --- |
| **Họ và tên** | Trần Thị Thùy |
| **Mã sinh viên (MSSV)** | `K235480106070` |
| **Lớp** | `K59KTPK01` |
| **Học phần** | Phát triển ứng dụng trên thiết bị di động |

---

## 3. Chức năng chính

### Thư viện & trang chi tiết truyện offline
- Tích hợp sẵn **4 truyện mẫu tiếng Việt** kèm ảnh bìa, thẻ tag, phần mô tả và nhiều chương để đọc ngay khi không có mạng.
- Tìm kiếm nhanh theo tên truyện/tác giả, lọc theo **thể loại** hoặc **thẻ tag**, đánh dấu truyện yêu thích và xóa truyện khi không cần.
- Nhấn vào một truyện sẽ mở **Trang chi tiết truyện** hiển thị ảnh bìa, thông tin cơ bản, các thẻ tag, mô tả và danh sách chương bên dưới — nhấn vào từng chương để mở thẳng nội dung chương tương ứng.

### Trình đọc truyện tùy chỉnh giao diện
- **4 chủ đề màu dịu mắt:** Sáng, Vàng dịu, Xám mắt, Đêm OLED.
- Tùy chỉnh **phông chữ**, **cỡ chữ**, **giãn dòng**, **căn lề**, **độ sáng dịu mắt** và chế độ đọc **cuộn dọc / lật trang** (trên bản web).
- Hỗ trợ **mục lục chương**, **đánh dấu trang (bookmark)** và tự động lưu tiến độ đọc gần nhất.

### Thêm, quản lý & chỉnh sửa truyện nhanh
- Nhập file **`.txt` / `.md` (UTF-8)** từ bộ nhớ điện thoại và tự động tách chương tiếng Việt theo mẫu `Chương 1`, `Hồi 1`, `Phần 1`...
- Danh sách **Truyện đã đăng** cho phép chọn lại bất kỳ truyện nào để sửa thông tin, thêm/bớt thẻ tag, chỉnh chương hoặc xóa truyện.
- **Tối ưu tốc độ (v1.2.0):** Đọc file, tách chương và lưu dữ liệu chạy trên luồng nền (`Executors` trên Android, bất đồng bộ trên web); SQLite bổ sung `upsertChapter` và `deleteChapterAndReindex` để lưu từng chương ngay lập tức.
- **Danh sách chương thu gọn & sửa từng chương:** Mỗi chương hiển thị gọn trên một dòng (số thứ tự, tiêu đề, số từ, đoạn trích ngắn); nhấn vào chương nào sẽ mở hộp thoại sửa riêng chương đó và ấn **Lưu chương**.

### Trang Tác giả & Dự án
- Hiển thị thông tin tác giả/sinh viên (`Trần Thị Thùy`, `K235480106070`, `K59KTPK01`, `Phát triển ứng dụng trên thiết bị di động`), thống kê số lượng truyện/chương trong máy và cho phép chỉnh sửa hồ sơ trực tiếp.

---

## 4. Nhật ký nâng cấp phiên bản

- **v1.0.0:** Khởi tạo ứng dụng đọc truyện offline Mực Đêm với 4 truyện mẫu tiếng Việt, trình đọc tùy chỉnh giao diện, mục lục, dấu trang, trang Tác giả & Dự án, mã nguồn Android Studio gốc (Kotlin + Java + SQLite) và workflow GitHub Actions.
- **v1.1.0:** Thêm trang chi tiết truyện (ảnh bìa, tag, mô tả, bấm từng chương mở đúng nội dung), nâng cấp mục Thêm truyện (danh sách truyện đã đăng để sửa/xóa, thẻ tag, tiêu đề từng chương) và cập nhật đầy đủ thông tin sinh viên/tác giả.
- **v1.2.0:** Tối ưu tốc độ tải/lưu truyện bằng xử lý nền và lưu từng chương đơn lẻ trên SQLite (`upsertChapter`, `deleteChapterAndReindex`), thu gọn danh sách chương thành từng dòng ngắn gọn, thêm hộp thoại sửa riêng từng chương và nút **Lưu chương**.

---

## 5. Cấu trúc thư mục chính

```text
├── app/
│   └── src/main/
│       ├── java/com/mucdem/reader/
│       │   ├── data/
│       │   │   ├── StoryDatabaseHelper.java   # SQLite v2 (stories, chapters, reading_progress, bookmarks)
│       │   │   └── StoryFileImporter.java     # Đọc .txt / .md UTF-8 và tách chương tiếng Việt
│       │   ├── model/StoryModels.kt           # Model dữ liệu, chủ đề màu, kiểu chữ, AuthorProfile
│       │   ├── prefs/ReaderPreferencesManager.kt
│       │   └── ui/
│       │       ├── MainActivity.kt            # Thư viện truyện offline
│       │       ├── StoryAdapter.kt
│       │       ├── StoryDetailActivity.kt     # Trang chi tiết truyện & danh sách chương
│       │       ├── ReaderActivity.kt          # Trình đọc toàn màn hình & tùy chỉnh giao diện
│       │       ├── AddStoryActivity.kt        # Nhập nền, quản lý truyện đã đăng & sửa từng chương
│       │       └── AboutActivity.kt           # Trang Tác giả & Dự án
│       └── res/layout/                        # Giao diện Material 3 (gồm item_chapter_editor.xml, dialog_edit_chapter.xml)
├── docs/images/                               # Ảnh chụp màn hình quá trình làm & build
├── src/                                       # Bản xem trước web / PWA (React + TypeScript)
├── .github/workflows/build-android-apk.yml    # Tự động build APK trên GitHub Actions
├── nhatky.md                                  # Nhật ký quá trình từ ý tưởng đến sản phẩm
└── README.md
```

---

## 6. Cách mở bằng Android Studio và xuất file APK

1. Clone hoặc tải dự án từ GitHub về máy tính.
2. Mở **Android Studio → Open** → chọn thư mục gốc của dự án (nơi có `settings.gradle.kts`, `build.gradle.kts` và thư mục `app/`).
3. Nếu gặp lỗi `Incompatible Gradle JVM version` (do máy dùng JDK 25), bấm **`Apply compatible Gradle JDK configuration and sync`** hoặc vào **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK** chọn **JDK 17** (hoặc **JDK 21**) → **OK** → **Sync Project with Gradle Files**.
4. Chạy thử trực tiếp bằng nút **▶ Run** hoặc xuất file cài đặt tại **Build → Build Bundle(s) / APK(s) → Build APK(s)** (`app/build/outputs/apk/debug/app-debug.apk`).

Ngoài ra, dự án có sẵn workflow GitHub Actions **Build Android APK (Kotlin + Java)** (`.github/workflows/build-android-apk.yml`) tự động xuất artifact `muc-dem-native-debug-apk` khi push lên nhánh `main`.
