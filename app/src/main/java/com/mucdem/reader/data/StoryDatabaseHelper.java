package com.mucdem.reader.data;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.mucdem.reader.model.BookmarkItem;
import com.mucdem.reader.model.Chapter;
import com.mucdem.reader.model.ReadingProgress;
import com.mucdem.reader.model.Story;

import java.util.ArrayList;
import java.util.List;

/**
 * Tầng lưu trữ SQLite thuần Java cho toàn bộ truyện, chương, dấu trang và tiến độ đọc offline.
 */
public class StoryDatabaseHelper extends SQLiteOpenHelper {

    private static final String DATABASE_NAME = "muc_dem_offline.db";
    private static final int DATABASE_VERSION = 2;

    private static final String TABLE_STORIES = "stories";
    private static final String TABLE_CHAPTERS = "chapters";
    private static final String TABLE_PROGRESS = "reading_progress";
    private static final String TABLE_BOOKMARKS = "bookmarks";

    public StoryDatabaseHelper(@NonNull Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }

    @Override
    public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        db.setForeignKeyConstraintsEnabled(true);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(
                "CREATE TABLE " + TABLE_STORIES + " (" +
                        "id TEXT PRIMARY KEY, " +
                        "title TEXT NOT NULL, " +
                        "author TEXT NOT NULL, " +
                        "genre TEXT NOT NULL, " +
                        "tags TEXT NOT NULL DEFAULT '', " +
                        "synopsis TEXT NOT NULL, " +
                        "is_favorite INTEGER NOT NULL DEFAULT 0, " +
                        "updated_at INTEGER NOT NULL" +
                        ")"
        );

        db.execSQL(
                "CREATE TABLE " + TABLE_CHAPTERS + " (" +
                        "id TEXT PRIMARY KEY, " +
                        "story_id TEXT NOT NULL, " +
                        "chapter_index INTEGER NOT NULL, " +
                        "title TEXT NOT NULL, " +
                        "content TEXT NOT NULL, " +
                        "FOREIGN KEY(story_id) REFERENCES " + TABLE_STORIES + "(id) ON DELETE CASCADE" +
                        ")"
        );

        db.execSQL(
                "CREATE TABLE " + TABLE_PROGRESS + " (" +
                        "story_id TEXT PRIMARY KEY, " +
                        "chapter_index INTEGER NOT NULL, " +
                        "scroll_percent INTEGER NOT NULL, " +
                        "last_read_at INTEGER NOT NULL, " +
                        "FOREIGN KEY(story_id) REFERENCES " + TABLE_STORIES + "(id) ON DELETE CASCADE" +
                        ")"
        );

        db.execSQL(
                "CREATE TABLE " + TABLE_BOOKMARKS + " (" +
                        "id TEXT PRIMARY KEY, " +
                        "story_id TEXT NOT NULL, " +
                        "chapter_index INTEGER NOT NULL, " +
                        "chapter_title TEXT NOT NULL, " +
                        "note TEXT NOT NULL, " +
                        "scroll_percent INTEGER NOT NULL, " +
                        "created_at INTEGER NOT NULL, " +
                        "FOREIGN KEY(story_id) REFERENCES " + TABLE_STORIES + "(id) ON DELETE CASCADE" +
                        ")"
        );

        seedSampleStories(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_BOOKMARKS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_PROGRESS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_CHAPTERS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_STORIES);
        onCreate(db);
    }

    private void seedSampleStories(SQLiteDatabase db) {
        long now = System.currentTimeMillis();

        insertStoryWithChapters(
                db,
                new Story(
                        "ben-song-mu",
                        "Bến Sông Mù Sương",
                        "Minh An",
                        "Kỳ ảo",
                        "Mỗi sáng mùa thu đặc sương, một chiếc thuyền gỗ mang đèn lồng vàng lại ghé ngang chờ những bức thư chưa kịp gửi.",
                        true,
                        now - 7_200_000L,
                        2,
                        "Kỳ ảo, Trữ tình, Hoàn thành, Miền Bắc"
                ),
                new String[]{
                        "Chương 1: Chiếc đèn lồng lúc bình minh",
                        "Chương 2: Nhịp chèo qua miền ký ức"
                },
                new String[]{
                        "Ở cuối con đường đất chạy dọc triền đê, nơi rặng lau sậy cao ngang vai người lớn, có một bến đò cũ mang tên bến Mù. Người trong làng bảo cứ vào những sáng mùa thu đặc sương, mặt sông lại lặng phắc như tấm gương mờ chưa ai lau.\n\nLâm mang theo chiếc hộp gỗ nhỏ đựng những lá thư mà bà ngoại để lại trước khi đi xa, cột chặt bằng sợi chỉ đỏ phai màu. Chẳng lá nào có địa chỉ rõ ràng, chỉ vỏn vẹn vài dòng nắn nót: \"Gửi người ở bờ bên kia sương\".\n\nTừ phía xa, một đốm sáng màu hổ phách chậm rãi trôi lại gần. Không nghe tiếng máy nổ, chỉ có thân thuyền gỗ mỏng manh rẽ nước thật êm như đang lướt trên lớp mây dày.",
                        "Chiếc đò rời bến khi vệt sáng xám vừa ló dạng sau dãy núi đá vôi. Ngồi trên khoang gỗ, Lâm nhận ra càng đi xa bờ, tiếng phố xá càng lùi lại rất khẽ.\n\n\"Mỗi lá thư trôi qua sông đều giữ lại một mùa cũ,\" người lái đò nói mà không ngoảnh lại. \"Có người gửi lời xin lỗi muộn, có người chỉ viết vài dòng kể rằng hàng cau trước ngõ đã ra buồng.\"\n\nKhi đặt lá thư cuối cùng vào khe gỗ dưới gốc đa bên kia sông, lòng Lâm nhẹ bẫng như vừa hoàn thành một lời hứa dài qua nhiều mùa thu."
                }
        );

        insertStoryWithChapters(
                db,
                new Story(
                        "tiem-sach-cu-pho-dong",
                        "Tiệm Sách Cũ Góc Phố Đông",
                        "Hà Phương",
                        "Đời thường",
                        "Một góc phố yên tĩnh với những kệ sách gỗ chạm trần, tách trà chiều ấm và mảnh giấy đánh dấu trang của người xưa.",
                        false,
                        now - 86_400_000L,
                        2,
                        "Đời thường, Chữa lành, Nhẹ nhàng, Tản văn"
                ),
                new String[]{
                        "Chương 1: Ô cửa chớp xanh buổi xế chiều",
                        "Chương 2: Mảnh giấy ghi chú trong trang 42"
                },
                new String[]{
                        "Tiệm sách nằm lọt thỏm giữa một hàng sửa đồng hồ và quán chè đỗ đen nhỏ. Không có biển hiệu đèn sáng, chỉ có tấm gỗ thông treo nghiêng trên cánh cửa chớp xanh: \"Sách cũ — mở cửa khi có nắng\".\n\nAn bước qua bậc thềm gỗ hơi lõm ở giữa, cái nóng ngoài đường lập tức nhường chỗ cho mùi giấy ngả vàng và gỗ thông khô dễ chịu.\n\nÔng chủ tiệm khẽ mỉm cười, chỉ tay về phía kệ gỗ thứ ba sát vách tường bên trái: \"Mọi cuốn sách nằm ở đó đều tự tìm người đọc của riêng nó.\"",
                        "An rút ra một tập tản văn bìa xanh rêu, gáy sách được khâu lại bằng chỉ bố rất khéo. Khi lật đến trang bốn mươi hai, một mảnh giấy kẻ ngang gấp đôi nhẹ nhàng rơi xuống lòng bàn tay cô.\n\nTrên đó là nét chữ nghiêng thanh mảnh: \"Đọc đoạn này khi trời vừa tạnh mưa. Nếu thấy lòng chộn rộn, hãy uống một ngụm nước ấm và nhìn ra ngoài cửa sổ mười phút.\""
                }
        );

        insertStoryWithChapters(
                db,
                new Story(
                        "thanh-pho-thuy-tinh",
                        "Thành Phố Thủy Tinh",
                        "Quốc Khánh",
                        "Viễn tưởng",
                        "Giữa những cây cầu kính mờ sương của đô thị ven biển năm 2094, một kỹ sư tìm thấy kho lưu trữ truyện viết tay ngoại tuyến.",
                        false,
                        now - 172_800_000L,
                        1,
                        "Viễn tưởng, Công nghệ, Tĩnh lặng, Truyện ngắn"
                ),
                new String[]{"Chương 1: Thư viện không cần sóng"},
                new String[]{
                        "Năm 2094, mọi bản tin và giáo trình đều truyền thẳng qua sóng không gian mà không cần chạm tay vào trang giấy. Duy là kỹ sư kiểm tra các hộp lưu trữ cục bộ đặt dưới hầm chắn sóng.\n\nMột tối mưa phùn dày đặc, lưới sóng toàn khu tạm ngắt để nâng cấp trạm khí tượng. Trong căn phòng bảo trì tầng bốn, Duy phát hiện một ổ đĩa cổ chứa hơn bốn nghìn tệp văn bản thuần túy mang đuôi .txt.\n\nDòng chú thích nhỏ cuối tệp đầu tiên viết: \"Nếu một ngày kết nối bị gián đoạn, bạn vẫn còn những câu chuyện này nằm gọn trong bộ nhớ máy.\""
                }
        );

        insertStoryWithChapters(
                db,
                new Story(
                        "kiem-vu-son",
                        "Đêm Tĩnh Kiếm Vũ Sơn",
                        "Lê Hoàng",
                        "Kiếm hiệp",
                        "Trên đỉnh núi đá mây phủ, người giữ đình gỗ dùng chén trà nóng thay cho kiếm pháp để hóa giải ân oán cũ.",
                        false,
                        now - 259_200_000L,
                        1,
                        "Kiếm hiệp, Cổ phong, Triết lý, Ngắn"
                ),
                new String[]{"Chương 1: Vị khách không mang kiếm"},
                new String[]{
                        "Đường lên Kiếm Vũ Sơn quanh co ba mươi sáu khúc cua, hai bên toàn thông già rễ bám chặt vào vách đá xám. Gần đến đỉnh có một ngôi đình gỗ mái cong dựng cheo leo bên bờ vực.\n\nChủ nhân ngôi đình là Lục Trần, một lão nhân ít nói sống bằng việc hái chè núi. Khi vị khách trẻ áo xám lên xin thỉnh giáo bảy thế kiếm trong gió, ông chỉ mỉm cười rót hai chén trà sành mộc.\n\n\"Kiếm sắc đến đâu, vung mãi cũng có lúc mỏi tay. Thứ khó giữ nhất chính là sự bình tĩnh trong lòng.\""
                }
        );
    }

    private void insertStoryWithChapters(
            SQLiteDatabase db,
            Story story,
            String[] titles,
            String[] contents
    ) {
        ContentValues sv = new ContentValues();
        sv.put("id", story.getId());
        sv.put("title", story.getTitle());
        sv.put("author", story.getAuthor());
        sv.put("genre", story.getGenre());
        sv.put("tags", story.getTags());
        sv.put("synopsis", story.getSynopsis());
        sv.put("is_favorite", story.isFavorite() ? 1 : 0);
        sv.put("updated_at", story.getUpdatedAt());
        db.insertWithOnConflict(TABLE_STORIES, null, sv, SQLiteDatabase.CONFLICT_REPLACE);

        for (int i = 0; i < titles.length; i++) {
            ContentValues cv = new ContentValues();
            cv.put("id", story.getId() + "-ch-" + (i + 1));
            cv.put("story_id", story.getId());
            cv.put("chapter_index", i);
            cv.put("title", titles[i]);
            cv.put("content", contents[i]);
            db.insertWithOnConflict(TABLE_CHAPTERS, null, cv, SQLiteDatabase.CONFLICT_REPLACE);
        }
    }

    public List<Story> getAllStories(@Nullable String genreFilter, @Nullable String query) {
        List<Story> result = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();

        StringBuilder sql = new StringBuilder(
                "SELECT s.id, s.title, s.author, s.genre, s.synopsis, s.is_favorite, s.updated_at, " +
                        "(SELECT COUNT(*) FROM " + TABLE_CHAPTERS + " c WHERE c.story_id = s.id) AS chapter_count, " +
                        "s.tags FROM " + TABLE_STORIES + " s WHERE 1=1"
        );
        List<String> args = new ArrayList<>();

        if (genreFilter != null && !genreFilter.isEmpty() && !genreFilter.equals("Tất cả")) {
            if (genreFilter.equals("Yêu thích")) {
                sql.append(" AND s.is_favorite = 1");
            } else {
                sql.append(" AND s.genre = ?");
                args.add(genreFilter);
            }
        }

        if (query != null && !query.trim().isEmpty()) {
            String like = "%" + query.trim() + "%";
            sql.append(" AND (s.title LIKE ? OR s.author LIKE ? OR s.genre LIKE ? OR s.tags LIKE ?)");
            args.add(like);
            args.add(like);
            args.add(like);
            args.add(like);
        }

        sql.append(" ORDER BY s.updated_at DESC");

        try (Cursor cursor = db.rawQuery(sql.toString(), args.toArray(new String[0]))) {
            while (cursor.moveToNext()) {
                result.add(new Story(
                        cursor.getString(0),
                        cursor.getString(1),
                        cursor.getString(2),
                        cursor.getString(3),
                        cursor.getString(4),
                        cursor.getInt(5) == 1,
                        cursor.getLong(6),
                        cursor.getInt(7),
                        cursor.getString(8)
                ));
            }
        }
        return result;
    }

    @Nullable
    public Story getStoryById(@NonNull String storyId) {
        SQLiteDatabase db = getReadableDatabase();
        String sql = "SELECT s.id, s.title, s.author, s.genre, s.synopsis, s.is_favorite, s.updated_at, " +
                "(SELECT COUNT(*) FROM " + TABLE_CHAPTERS + " c WHERE c.story_id = s.id) AS chapter_count, " +
                "s.tags FROM " + TABLE_STORIES + " s WHERE s.id = ? LIMIT 1";
        try (Cursor cursor = db.rawQuery(sql, new String[]{storyId})) {
            if (cursor.moveToFirst()) {
                return new Story(
                        cursor.getString(0),
                        cursor.getString(1),
                        cursor.getString(2),
                        cursor.getString(3),
                        cursor.getString(4),
                        cursor.getInt(5) == 1,
                        cursor.getLong(6),
                        cursor.getInt(7),
                        cursor.getString(8)
                );
            }
        }
        return null;
    }

    public List<Chapter> getChaptersForStory(@NonNull String storyId) {
        List<Chapter> chapters = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        String sql = "SELECT id, story_id, chapter_index, title, content FROM " + TABLE_CHAPTERS +
                " WHERE story_id = ? ORDER BY chapter_index ASC";
        try (Cursor cursor = db.rawQuery(sql, new String[]{storyId})) {
            while (cursor.moveToNext()) {
                chapters.add(new Chapter(
                        cursor.getString(0),
                        cursor.getString(1),
                        cursor.getInt(2),
                        cursor.getString(3),
                        cursor.getString(4)
                ));
            }
        }
        return chapters;
    }

    public void saveStory(@NonNull Story story, @NonNull List<Chapter> chapters) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            ContentValues sv = new ContentValues();
            sv.put("id", story.getId());
            sv.put("title", story.getTitle());
            sv.put("author", story.getAuthor());
            sv.put("genre", story.getGenre());
            sv.put("tags", story.getTags());
            sv.put("synopsis", story.getSynopsis());
            sv.put("is_favorite", story.isFavorite() ? 1 : 0);
            sv.put("updated_at", story.getUpdatedAt());
            db.insertWithOnConflict(TABLE_STORIES, null, sv, SQLiteDatabase.CONFLICT_REPLACE);

            db.delete(TABLE_CHAPTERS, "story_id = ?", new String[]{story.getId()});
            for (int i = 0; i < chapters.size(); i++) {
                Chapter ch = chapters.get(i);
                ContentValues cv = new ContentValues();
                cv.put("id", ch.getId());
                cv.put("story_id", story.getId());
                cv.put("chapter_index", i);
                cv.put("title", ch.getTitle());
                cv.put("content", ch.getContent());
                db.insert(TABLE_CHAPTERS, null, cv);
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    /**
     * Lưu nhanh một chương duy nhất mà không phải ghi lại toàn bộ các chương khác của truyện.
     */
    public void upsertChapter(@NonNull Chapter chapter) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            ContentValues cv = new ContentValues();
            cv.put("id", chapter.getId());
            cv.put("story_id", chapter.getStoryId());
            cv.put("chapter_index", chapter.getIndex());
            cv.put("title", chapter.getTitle());
            cv.put("content", chapter.getContent());
            db.insertWithOnConflict(TABLE_CHAPTERS, null, cv, SQLiteDatabase.CONFLICT_REPLACE);

            ContentValues sv = new ContentValues();
            sv.put("updated_at", System.currentTimeMillis());
            db.update(TABLE_STORIES, sv, "id = ?", new String[]{chapter.getStoryId()});
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    /**
     * Xóa nhanh một chương và cập nhật lại chỉ mục các chương còn lại.
     */
    public void deleteChapterAndReindex(@NonNull String storyId, @NonNull String chapterId) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.delete(TABLE_CHAPTERS, "id = ? AND story_id = ?", new String[]{chapterId, storyId});
            List<Chapter> remaining = getChaptersForStory(storyId);
            for (int i = 0; i < remaining.size(); i++) {
                ContentValues cv = new ContentValues();
                cv.put("chapter_index", i);
                db.update(TABLE_CHAPTERS, cv, "id = ?", new String[]{remaining.get(i).getId()});
            }
            ContentValues sv = new ContentValues();
            sv.put("updated_at", System.currentTimeMillis());
            db.update(TABLE_STORIES, sv, "id = ?", new String[]{storyId});
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public void toggleFavorite(@NonNull String storyId, boolean isFavorite) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put("is_favorite", isFavorite ? 1 : 0);
        db.update(TABLE_STORIES, values, "id = ?", new String[]{storyId});
    }

    public void deleteStory(@NonNull String storyId) {
        SQLiteDatabase db = getWritableDatabase();
        db.delete(TABLE_STORIES, "id = ?", new String[]{storyId});
    }

    public void saveProgress(@NonNull ReadingProgress progress) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put("story_id", progress.getStoryId());
        values.put("chapter_index", progress.getChapterIndex());
        values.put("scroll_percent", progress.getScrollPercent());
        values.put("last_read_at", progress.getLastReadAt());
        db.insertWithOnConflict(TABLE_PROGRESS, null, values, SQLiteDatabase.CONFLICT_REPLACE);
    }

    @Nullable
    public ReadingProgress getProgress(@NonNull String storyId) {
        SQLiteDatabase db = getReadableDatabase();
        String sql = "SELECT story_id, chapter_index, scroll_percent, last_read_at FROM " +
                TABLE_PROGRESS + " WHERE story_id = ? LIMIT 1";
        try (Cursor cursor = db.rawQuery(sql, new String[]{storyId})) {
            if (cursor.moveToFirst()) {
                return new ReadingProgress(
                        cursor.getString(0),
                        cursor.getInt(1),
                        cursor.getInt(2),
                        cursor.getLong(3)
                );
            }
        }
        return null;
    }

    public void addBookmark(@NonNull BookmarkItem item) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put("id", item.getId());
        values.put("story_id", item.getStoryId());
        values.put("chapter_index", item.getChapterIndex());
        values.put("chapter_title", item.getChapterTitle());
        values.put("note", item.getNote());
        values.put("scroll_percent", item.getScrollPercent());
        values.put("created_at", item.getCreatedAt());
        db.insertWithOnConflict(TABLE_BOOKMARKS, null, values, SQLiteDatabase.CONFLICT_REPLACE);
    }

    public List<BookmarkItem> getBookmarksForStory(@NonNull String storyId) {
        List<BookmarkItem> list = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        String sql = "SELECT id, story_id, chapter_index, chapter_title, note, scroll_percent, created_at FROM " +
                TABLE_BOOKMARKS + " WHERE story_id = ? ORDER BY created_at DESC";
        try (Cursor cursor = db.rawQuery(sql, new String[]{storyId})) {
            while (cursor.moveToNext()) {
                list.add(new BookmarkItem(
                        cursor.getString(0),
                        cursor.getString(1),
                        cursor.getInt(2),
                        cursor.getString(3),
                        cursor.getString(4),
                        cursor.getInt(5),
                        cursor.getLong(6)
                ));
            }
        }
        return list;
    }

    public void deleteBookmark(@NonNull String bookmarkId) {
        SQLiteDatabase db = getWritableDatabase();
        db.delete(TABLE_BOOKMARKS, "id = ?", new String[]{bookmarkId});
    }

    public int countChapters() {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor cursor = db.rawQuery("SELECT COUNT(*) FROM " + TABLE_CHAPTERS, null)) {
            return cursor.moveToFirst() ? cursor.getInt(0) : 0;
        }
    }

    public int countBookmarks() {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor cursor = db.rawQuery("SELECT COUNT(*) FROM " + TABLE_BOOKMARKS, null)) {
            return cursor.moveToFirst() ? cursor.getInt(0) : 0;
        }
    }
}
