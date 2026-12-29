# Mực Đêm — Ứng dụng đọc truyện offline (Kotlin + Java / Android Studio)

Ứng dụng đọc truyện chữ offline được xây dựng với **mã nguồn Android gốc viết bằng Kotlin & Java** (`app/src/main/...`) sẵn sàng mở trực tiếp bằng **Android Studio** để xuất file `.apk`, đồng thời kèm **bản xem trước web/PWA tương tác** (`src/`).

## Thông tin tác giả & học phần
- **Tác giả:** Trần Thị Thùy
- **MSSV:** `K235480106070`
- **Lớp:** `K59KTPK01`
- **Học phần:** Phát triển ứng dụng trên thiết bị di động
- **Phiên bản hiện tại:** `1.2.0`

---

## Những tính năng đã làm được

### 1. Thư viện truyện offline
- Tích hợp sẵn 4 truyện mẫu tiếng Việt kèm ảnh bìa, thẻ tag, mô tả và nhiều chương để đọc ngay không cần mạng.
- Tìm kiếm theo tên truyện/tác giả, lọc theo thể loại và thẻ tag, đánh dấu truyện yêu thích.
- Trang **Chi tiết truyện**: hiển thị ảnh bìa, tên truyện, tác giả, các thẻ tag (nhấn vào tag để lọc), phần mô tả và danh sách chương bên dưới — nhấn vào từng chương sẽ mở thẳng nội dung chương đó.

### 2. Trình đọc truyện tùy chỉnh sâu
- Hỗ trợ 4 chủ đề màu dịu mắt: **Sáng**, **Vàng dịu**, **Xám mắt**, **Đêm OLED**.
- Tùy chỉnh phông chữ, cỡ chữ, giãn dòng, căn lề, độ sáng dịu mắt và chuyển chế độ đọc cuộn dọc / lật trang (trên bản web).
- Tự động lưu vị trí/tiến độ đọc gần nhất, hỗ trợ **Mục lục chương** và **Dấu trang**.

### 3. Thêm, quản lý & chỉnh sửa truyện nhanh
- Hỗ trợ nhập file `.txt` / `.md` (UTF-8) từ bộ nhớ thiết bị và tự động tách chương tiếng Việt theo mẫu `Chương 1`, `Hồi 1`, `Phần 1`...
- Danh sách **Truyện đã đăng** cho phép mở lại bất kỳ truyện nào để **Sửa** thông tin, thêm/bớt thẻ tag, chỉnh sửa chương hoặc **Xóa** truyện.
- **Danh sách chương thu gọn**: mỗi chương chỉ hiển thị ngắn gọn trên một dòng (số chương, tiêu đề, số từ và đoạn xem trước ngắn) giúp cuộn nhanh ngay cả với truyện nhiều chương.
- **Chỉnh sửa từng chương riêng lẻ**: nhấn trực tiếp vào một chương (hoặc nút **Sửa**) để mở hộp thoại chỉnh tiêu đề + nội dung của riêng chương đó và ấn **Lưu chương** ngay lập tức.

### 4. Trang Thông tin tác giả & Dự án
- Hiển thị đầy đủ thông tin sinh viên/tác giả (`Trần Thị Thùy`, MSSV `K235480106070`, Lớp `K59KTPK01`, Học phần `Phát triển ứng dụng trên thiết bị di động`), thống kê thư viện offline và cho phép chỉnh sửa hồ sơ tác giả trực tiếp trong ứng dụng.

---

## Nhật ký nâng cấp (Changelog)

### v1.2.0 — Tối ưu tốc độ tải/lưu truyện & sửa chương gọn nhẹ
- **Tăng tốc nhập file và lưu truyện**: chuyển toàn bộ thao tác đọc file `.txt`/`.md`, tách chương và ghi SQLite sang luồng nền (`Executors.newSingleThreadExecutor()` trên Android); trên web tách chương bất đồng bộ không làm đứng giao diện kèm trạng thái đang xử lý.
- **Lưu/xóa từng chương đơn lẻ trên SQLite**: bổ sung `upsertChapter(Chapter)` và `deleteChapterAndReindex(storyId, chapterId)` trong `StoryDatabaseHelper.java` để cập nhật ngay đúng 1 chương mà không phải ghi lại toàn bộ truyện.
- **Thu gọn giao diện danh sách chương**: cập nhật `item_chapter_editor.xml` (Android) và `ImportStoryView.tsx` (Web) để hiển thị từng chương dạng dòng ngắn gọn gồm số thứ tự, tiêu đề, số từ, đoạn trích ngắn và nút Sửa/Xóa.
- **Hộp thoại sửa riêng từng chương**: thêm `dialog_edit_chapter.xml` (Android) và hộp thoại chỉnh chương tập trung trên web — nhấn vào chương nào sửa chương đó và bấm **Lưu chương** để lưu ngay.

### v1.1.0 — Trang chi tiết truyện, quản lý truyện đã đăng & thông tin tác giả
- **Thêm trang chi tiết truyện** (`StoryDetailActivity.kt` / `StoryDetailView.tsx`): hiển thị ảnh bìa, thông tin cơ bản, các thẻ tag, mô tả và danh sách chương; nhấn vào từng chương mở đúng nội dung chương tương ứng (`EXTRA_CHAPTER_INDEX`).
- **Nâng cấp mục Thêm truyện**: bổ sung danh sách **Truyện đã đăng** để chọn sửa/xóa, hỗ trợ nhập **thẻ tag** (cột `tags` trong SQLite v2) và đặt **tiêu đề riêng cho từng chương**.
- **Cập nhật thông tin tác giả & học phần**: hiển thị mặc định Trần Thị Thùy, MSSV `K235480106070`, Lớp `K59KTPK01`, Học phần `Phát triển ứng dụng trên thiết bị di động` trên cả Android và Web.

### v1.0.0 — Phiên bản đầu tiên
- Khởi tạo ứng dụng đọc truyện offline **Mực Đêm** với 4 truyện mẫu tiếng Việt.
- Tích hợp trình đọc tùy chỉnh giao diện (4 chủ đề màu, phông chữ, cỡ chữ, giãn dòng, mục lục, dấu trang, tự lưu tiến độ).
- Chuyển dự án sang cấu trúc **Android Studio gốc (Kotlin + Java + SQLite + Material Components 3)** kèm workflow GitHub Actions tự động xuất APK và bản xem trước Web/PWA.

---

## Mở và build file APK trực tiếp bằng Android Studio
1. Push mã nguồn lên GitHub rồi `git clone` về máy tính (hoặc tải ZIP từ GitHub).
2. Mở **Android Studio** → chọn **Open** → chọn thư mục gốc dự án (nơi chứa `settings.gradle.kts`, `build.gradle.kts` và thư mục `app/`).
3. Đợi Android Studio tải Gradle 8.9 và đồng bộ dự án (`Sync Project with Gradle Files`).
4. Chọn menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. File cài đặt nằm tại:
   ```text
   app/build/outputs/apk/debug/app-debug.apk
   ```

## Tự động xuất file APK trên GitHub Actions
File `.github/workflows/build-android-apk.yml` đã cấu hình sẵn **Java 17 + Android SDK + Gradle 8.9**:
1. Push mã nguồn lên nhánh `main` trên GitHub.
2. Mở tab **Actions** → chọn workflow **Build Android APK (Kotlin + Java)**.
3. Sau khi build xong, tải artifact **`muc-dem-native-debug-apk`** và giải nén để lấy `app-debug.apk`.

## Cấu trúc mã nguồn Android (`app/src/main/`)
- `java/com/mucdem/reader/data/StoryDatabaseHelper.java` — Cơ sở dữ liệu SQLite (Java, v2): bảng `stories` (kèm cột `tags`), `chapters`, `reading_progress`, `bookmarks`, hỗ trợ `upsertChapter` và `deleteChapterAndReindex` tốc độ cao.
- `java/com/mucdem/reader/data/StoryFileImporter.java` — Tiện ích đọc file `.txt` / `.md` (UTF-8) từ bộ nhớ thiết bị và tự động tách chương tiếng Việt.
- `java/com/mucdem/reader/model/StoryModels.kt` — Mô hình dữ liệu (`Story`, `Chapter`, `AuthorProfile` gồm MSSV/Lớp/Học phần), 4 chủ đề màu đọc và 3 kiểu chữ.
- `java/com/mucdem/reader/prefs/ReaderPreferencesManager.kt` — Lưu cấu hình giao diện đọc và hồ sơ tác giả bằng `SharedPreferences`.
- `java/com/mucdem/reader/ui/MainActivity.kt` & `StoryAdapter.kt` — Thư viện offline, tìm kiếm, lọc thể loại, yêu thích, mở trang chi tiết truyện.
- `java/com/mucdem/reader/ui/StoryDetailActivity.kt` — Trang chi tiết truyện (ảnh bìa, thẻ tag, mô tả, sửa/xóa, danh sách chương bấm trực tiếp vào từng chương).
- `java/com/mucdem/reader/ui/ReaderActivity.kt` — Trình đọc truyện toàn màn hình (nhận `EXTRA_CHAPTER_INDEX`), tự lưu tiến độ cuộn, mục lục, dấu trang, BottomSheet tùy chỉnh giao diện.
- `java/com/mucdem/reader/ui/AddStoryActivity.kt` — Nhập truyện `.txt`/`.md` trên luồng nền (`Executors`), quản lý truyện đã đăng, danh sách chương thu gọn và hộp thoại sửa/lưu từng chương ngay lập tức.
- `java/com/mucdem/reader/ui/AboutActivity.kt` — Trang **Thông tin tác giả & Dự án** (có hộp thoại sửa hồ sơ tác giả).
- `res/layout/item_chapter_editor.xml` & `res/layout/dialog_edit_chapter.xml` — Giao diện dòng chương thu gọn và hộp thoại sửa riêng từng chương.
- `res/layout/*.xml`, `res/values*/`, `res/menu/`, `res/mipmap-anydpi-v26/` — Toàn bộ giao diện Material Components 3 (hỗ trợ nền sáng/tối).

## Đưa mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "Nang cap Muc Dem v1.2.0: tai chuong nhanh, sua tung chuong, cap nhat README"
git branch -M main
git remote add origin https://github.com/<ten-cua-ban>/<ten-repo>.git
git push -u origin main
```

## Bản xem trước web / PWA
Thư mục `src/` giữ nguyên bản xem trước web tương tác (`npm run dev` / `npm run build`) đồng bộ đầy đủ tính năng với bản Android gốc, hỗ trợ lưu offline bằng IndexedDB.
