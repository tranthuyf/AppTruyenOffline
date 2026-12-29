# Mực Đêm — Ứng dụng đọc truyện offline (Kotlin + Java / Android Studio)

Kho mã chứa đầy đủ **mã nguồn Android gốc viết bằng Kotlin & Java** (`app/src/main/...`) sẵn sàng mở trực tiếp bằng **Android Studio** để build thành file `.apk`, đồng thời giữ bản xem trước web tương tác (`src/`).

## Mở và build file APK trực tiếp bằng Android Studio
1. Push mã nguồn lên GitHub rồi `git clone` về máy tính (hoặc tải ZIP từ GitHub).
2. Mở **Android Studio** → chọn **Open** → chọn thư mục gốc dự án (nơi chứa `settings.gradle.kts`, `build.gradle.kts`, và thư mục `app/`).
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
- `java/com/mucdem/reader/data/StoryDatabaseHelper.java` — Cơ sở dữ liệu SQLite (Java): bảng `stories`, `chapters`, `reading_progress`, `bookmarks` kèm 4 truyện mẫu tiếng Việt.
- `java/com/mucdem/reader/data/StoryFileImporter.java` — Tiện ích đọc file `.txt` / `.md` (UTF-8) từ bộ nhớ thiết bị và tự động tách chương tiếng Việt.
- `java/com/mucdem/reader/model/StoryModels.kt` — Mô hình dữ liệu, 4 chủ đề màu đọc (`Sáng`, `Vàng dịu`, `Xám mắt`, `Đêm OLED`) và 3 kiểu chữ.
- `java/com/mucdem/reader/prefs/ReaderPreferencesManager.kt` — Lưu cấu hình giao diện đọc và hồ sơ tác giả bằng `SharedPreferences`.
- `java/com/mucdem/reader/ui/MainActivity.kt` & `StoryAdapter.kt` — Thư viện offline, tìm kiếm, lọc thể loại, yêu thích, xóa truyện.
- `java/com/mucdem/reader/ui/ReaderActivity.kt` — Trình đọc truyện toàn màn hình, tự lưu tiến độ cuộn, mục lục, dấu trang, BottomSheet tùy chỉnh giao diện.
- `java/com/mucdem/reader/ui/AddStoryActivity.kt` — Nhập truyện `.txt`/`.md` hoặc tự soạn và lưu vào SQLite.
- `java/com/mucdem/reader/ui/AboutActivity.kt` — Trang **Thông tin tác giả & Dự án** (có hộp thoại sửa hồ sơ tác giả).
- `res/layout/*.xml`, `res/values*/`, `res/menu/`, `res/mipmap-anydpi-v26/` — Toàn bộ giao diện Material Components 3 (hỗ trợ nền sáng/tối).

## Đưa mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "Them ma nguon Android Kotlin + Java Muc Dem"
git branch -M main
git remote add origin https://github.com/<ten-cua-ban>/<ten-repo>.git
git push -u origin main
```

## Bản xem trước web
Thư mục `src/` giữ nguyên bản xem trước web tương tác (`npm run dev` / `npm run build`).
