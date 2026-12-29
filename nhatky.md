# Nhật ký phát triển dự án — Mực Đêm

- **Ứng dụng:** Mực Đêm (Ứng dụng đọc truyện offline trên Android)
- **Tác giả:** Trần Thị Thùy — **MSSV:** `K235480106070` — **Lớp:** `K59KTP.K01`
- **Học phần:** Phát triển ứng dụng trên thiết bị di động
- **Phiên bản hiện tại:** `1.2.0`

Tài liệu này ghi lại các bước chính từ lúc hình thành ý tưởng đến khi hoàn thiện mã nguồn Android (Kotlin + Java), bản xem trước web/PWA và cấu hình build file APK trên Android Studio.

---

## Bước 1: Hình thành ý tưởng & xác định yêu cầu

- **Vấn đề:** Nhiều ứng dụng đọc truyện hiện nay yêu cầu mạng liên tục, chứa nhiều quảng cáo và khó tùy chỉnh giao diện cho phù hợp khi đọc ban đêm.
- **Ý tưởng:** Xây dựng ứng dụng **Mực Đêm** cho phép đọc truyện **hoàn toàn offline**, người dùng có thể tự nhập truyện `.txt`/`.md`, sắp xếp thành từng chương và tùy biến màu nền, phông chữ, cỡ chữ, giãn dòng để bảo vệ mắt.
- **Yêu cầu ban đầu:**
  - Chạy được trên Android (mã nguồn gốc **Kotlin + Java**, mở và build APK trên Android Studio).
  - Quản lý dữ liệu truyện offline bằng SQLite ngay trên thiết bị.
  - Có trang **Thông tin tác giả & dự án** rõ ràng để phục vụ báo cáo học phần.
  - Có thể đẩy mã nguồn lên GitHub để lưu trữ và build APK tự động.

<p align="center">
  <img src="public/pwa-192x192.png" alt="Biểu tượng ứng dụng Mực Đêm" width="96" />
</p>

---

## Bước 2: Thiết kế nhận diện, ảnh bìa & dữ liệu mẫu

- Lựa chọn phong cách tối giản, thiên về sách giấy và mực đêm để tập trung vào trải nghiệm đọc dài.
- Chuẩn bị **4 truyện mẫu tiếng Việt** kèm bộ ảnh bìa minh họa lưu trực tiếp trong repo và banner không gian tác giả:
  - *Bến Sông Mù* (`src/assets/images/cover_ben_song_mu_1798532349475.jpg`)
  - *Tiệm Sách Cũ Cuối Phố* (`src/assets/images/cover_tiem_sach_cu_1798532350431.jpg`)
  - *Thành Phố Thủy Tinh* (`src/assets/images/cover_thanh_pho_thuy_tinh_1798532349914.jpg`)
  - *Kiếm Vũ Sơn* (`src/assets/images/cover_kiem_vu_son_1798532351282.jpg`)

<table>
  <tr>
    <td align="center"><img src="src/assets/images/cover_ben_song_mu_1798532349475.jpg" alt="Ảnh bìa Bến Sông Mù" width="140" /></td>
    <td align="center"><img src="src/assets/images/cover_tiem_sach_cu_1798532350431.jpg" alt="Ảnh bìa Tiệm Sách Cũ" width="140" /></td>
    <td align="center"><img src="src/assets/images/cover_thanh_pho_thuy_tinh_1798532349914.jpg" alt="Ảnh bìa Thành Phố Thủy Tinh" width="140" /></td>
    <td align="center"><img src="src/assets/images/cover_kiem_vu_son_1798532351282.jpg" alt="Ảnh bìa Kiếm Vũ Sơn" width="140" /></td>
  </tr>
</table>


---

## Bước 3: Xây dựng phiên bản đầu tiên (v1.0.0)

- Thiết lập dự án Android Studio gốc (`settings.gradle.kts`, `build.gradle.kts`, `gradle/wrapper/gradle-wrapper.properties` dùng **Gradle 8.9**, **AGP 8.7.2**, **Kotlin 2.0.21**, **Java 17**).
- Xây dựng tầng dữ liệu bằng **Java**:
  - `StoryDatabaseHelper.java` quản lý các bảng `stories`, `chapters`, `reading_progress`, `bookmarks`.
  - `StoryFileImporter.java` đọc file `.txt`/`.md` (UTF-8) qua Android Storage Access Framework và tự động tách chương tiếng Việt.
- Xây dựng giao diện bằng **Kotlin + Material Components 3 + ViewBinding**:
  - `MainActivity.kt` & `StoryAdapter.kt`: hiển thị thư viện truyện offline, tìm kiếm, lọc thể loại, yêu thích.
  - `ReaderActivity.kt`: trình đọc toàn màn hình, 4 chủ đề màu (`Sáng`, `Vàng dịu`, `Xám mắt`, `Đêm OLED`), 3 kiểu chữ, thanh chỉnh cỡ chữ/giãn dòng, mục lục, dấu trang và tự động lưu tiến độ đọc.
  - `AddStoryActivity.kt`: thêm truyện mới từ file hoặc tự soạn nội dung.
  - `AboutActivity.kt`: hiển thị thông tin tác giả và dự án, hỗ trợ sửa hồ sơ.
- Đồng thời hoàn thiện bản xem trước web/PWA (`src/`) lưu dữ liệu bằng IndexedDB để dễ kiểm tra tính năng ngay trên trình duyệt.
- Cấu hình workflow GitHub Actions `.github/workflows/build-android-apk.yml` để tự động đóng gói `app-debug.apk`.

<img width="1920" height="1080" alt="Screenshot 2026-12-29 155302" src="https://github.com/user-attachments/assets/0ec1605f-d197-40b6-a215-0ec9d750b45c" />
<img width="1920" height="1080" alt="Screenshot 2026-12-29 161349" src="https://github.com/user-attachments/assets/b746fb74-d4ed-4f07-a19d-c1b799d45ed4" />
<img width="1920" height="1080" alt="Screenshot 2026-12-29 165008" src="https://github.com/user-attachments/assets/4f8ee4b3-ecaa-448b-9b2d-a070b8928e2e" />
<img width="1920" height="1080" alt="Screenshot 2026-12-29 182142" src="https://github.com/user-attachments/assets/3f626cc8-140e-43dc-86a0-e2e2014774b1" />

---

## Bước 4: Nâng cấp trang chi tiết truyện, quản lý truyện đã đăng & thông tin tác giả (v1.1.0)

Sau khi dùng thử phiên bản đầu, dự án được nâng cấp theo nhu cầu sử dụng thực tế:
- **Thêm trang chi tiết truyện** (`StoryDetailActivity.kt` trên Android và `StoryDetailView.tsx` trên web): khi nhấn vào một truyện sẽ hiển thị ảnh bìa, thông tin cơ bản, các **thẻ tag**, mô tả và danh sách chương bên dưới; nhấn vào từng chương sẽ mở thẳng nội dung chương tương ứng (`EXTRA_CHAPTER_INDEX`).
- **Nâng cấp mục Thêm truyện:** bổ sung danh sách **Truyện đã đăng** để chọn sửa/xóa truyện cũ; thêm ô nhập **thẻ tag** (nâng SQLite lên schema v2 có cột `tags`) và hỗ trợ đặt **tiêu đề riêng cho từng chương**.
- **Cập nhật thông tin tác giả & học phần:** mặc định hiển thị `Trần Thị Thùy`, MSSV `K235480106070`, Lớp `K59KTPK01`, Học phần `Phát triển ứng dụng trên thiết bị di động`.
<img width="1920" height="1080" alt="Screenshot 2026-12-29 184751" src="https://github.com/user-attachments/assets/f843eed7-924e-43d7-b8c3-99766daecec3" />
<img width="1920" height="1080" alt="Screenshot 2026-12-29 185004" src="https://github.com/user-attachments/assets/a9c346f3-8e7f-48ef-a8f6-a0f60055a136" />

---

## Bước 5: Tối ưu tốc độ tải chương & cải tiến giao diện sửa từng chương (v1.2.0)

Phát hiện vấn đề thực tế khi đăng truyện dài: việc lưu/tách chương làm giao diện chờ lâu và khung nội dung tất cả các chương mở sẵn quá dài. Đã xử lý triệt để:
- **Chạy nền không đứng máy:** chuyển thao tác đọc file, tách chương và ghi SQLite trong `AddStoryActivity.kt` sang `Executors.newSingleThreadExecutor()`; trên web (`ImportStoryView.tsx`) tách chương bất đồng bộ kèm thông báo trạng thái.
- **Lưu từng chương đơn lẻ trong SQLite:** bổ sung hai phương thức `upsertChapter(Chapter)` và `deleteChapterAndReindex(storyId, chapterId)` trong `StoryDatabaseHelper.java` để chỉ ghi lại đúng chương vừa sửa thay vì toàn bộ truyện.
- **Thu gọn danh sách chương:** thiết kế lại `item_chapter_editor.xml` để mỗi chương chỉ hiện ngắn gọn trên một dòng (số chương, tiêu đề, số từ, đoạn xem trước ngắn, nút Sửa/Xóa).
- **Hộp thoại sửa riêng từng chương:** tạo `dialog_edit_chapter.xml` (Android) và hộp thoại tương ứng trên web — bấm vào chương nào sẽ mở riêng chương đó để chỉnh sửa và ấn **Lưu chương** ngay lập tức.
- Đồng bộ số phiên bản lên **`1.2.0`** (`versionCode = 2`) trong `app/build.gradle.kts`, màn hình Giới thiệu và `README.md`.
<img width="1920" height="1080" alt="Screenshot 2026-12-29 193858" src="https://github.com/user-attachments/assets/a75203a6-8423-4db9-bcef-f5bb5dd34391" />
<img width="1920" height="1080" alt="Screenshot 2026-12-29 193938" src="https://github.com/user-attachments/assets/29be94b8-7719-4220-9336-b8cdd9567ef8" />

---

## Bước 6: Đẩy mã nguồn lên GitHub, mở trên Android Studio & sửa lỗi Gradle JVM

- Đẩy toàn bộ dự án lên GitHub và mở thư mục gốc bằng **Android Studio** trên Windows (đã kết nối thiết bị thật `realme RMX3357`).
- Khi đồng bộ lần đầu, Android Studio báo lỗi **`Incompatible Gradle JVM version`** vì Gradle của máy đang trỏ tới **JetBrains Runtime 25 (`25.0.4.1`)**, không tương thích với **Gradle 8.9** của dự án:

<p align="center">
  <img src="docs/images/android-studio-loi-gradle-jvm.png" alt="Lỗi Incompatible Gradle JVM version trong Android Studio khi mở dự án Mực Đêm" width="760" />
</p>

- Mở hộp thoại cấu hình **Gradle JDK** (`Change Gradle JDK configuration` / **Settings → Build, Execution, Deployment → Build Tools → Gradle**) để chuyển từ **JetBrains Runtime 25.0.4** sang **JDK 17** (hoặc **JDK 21**), sau đó nhấn **OK** và **Sync Project with Gradle Files**:

<p align="center">
  <img src="docs/images/android-studio-chon-gradle-jdk.png" alt="Hộp thoại chọn Gradle JDK trong Android Studio" width="560" />
</p>

---

## Bước 7: Hoàn thiện tài liệu & chuẩn bị đóng gói APK

- Hoàn thiện `README.md` (giới thiệu dự án, ý tưởng, chức năng chính, thông tin tác giả, cấu trúc mã nguồn, hướng dẫn build APK) và `nhatky.md` (lưu lại toàn bộ hành trình phát triển kèm hình ảnh trong repo).
- Bản xem trước web đã biên dịch (`npm run build`) và kiểm tra TypeScript (`tsc --noEmit`) thành công; toàn bộ **22 tệp XML** giao diện Android đều hợp lệ.
- Bước tiếp theo khi nộp/cài đặt: đồng bộ mã nguồn mới nhất lên GitHub, chọn JDK 17/21 trong Android Studio, bấm **Run** trên điện thoại hoặc chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)** để xuất file `app-debug.apk`.


