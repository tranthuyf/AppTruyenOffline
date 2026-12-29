package com.mucdem.reader.data;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;

import androidx.annotation.NonNull;

import com.mucdem.reader.model.Chapter;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Tiện ích Java đọc file văn bản (.txt / .md) từ bộ nhớ thiết bị và tự động tách chương tiếng Việt.
 */
public final class StoryFileImporter {

    private static final Pattern CHAPTER_PATTERN = Pattern.compile(
            "^(#{1,3}\\s+|Chương\\s+\\d+|Hồi\\s+\\d+|Phần\\s+\\d+|Mục\\s+\\d+).*",
            Pattern.CASE_INSENSITIVE
    );

    private StoryFileImporter() {
    }

    @NonNull
    public static String readTextFromUri(@NonNull Context context, @NonNull Uri uri) throws IOException {
        ContentResolver resolver = context.getContentResolver();
        StringBuilder builder = new StringBuilder();
        try (InputStream inputStream = resolver.openInputStream(uri)) {
            if (inputStream == null) {
                throw new IOException("Không thể mở tệp đã chọn");
            }
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(inputStream, StandardCharsets.UTF_8)
            )) {
                String line;
                while ((line = reader.readLine()) != null) {
                    builder.append(line).append('\n');
                }
            }
        }
        return builder.toString().trim();
    }

    @NonNull
    public static String resolveDisplayName(@NonNull Context context, @NonNull Uri uri) {
        String name = "Truyện mới";
        try (Cursor cursor = context.getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    String raw = cursor.getString(idx);
                    if (raw != null && !raw.trim().isEmpty()) {
                        name = raw.replaceAll("\\.(txt|md|markdown)$", "").replace('_', ' ').trim();
                    }
                }
            }
        }
        return name;
    }

    @NonNull
    public static List<Chapter> splitIntoChapters(
            @NonNull String storyId,
            @NonNull String rawText,
            @NonNull String fallbackTitle
    ) {
        List<Chapter> chapters = new ArrayList<>();
        String normalized = rawText.replace("\r\n", "\n").trim();
        if (normalized.isEmpty()) {
            return chapters;
        }

        String[] lines = normalized.split("\n");
        String currentTitle = null;
        StringBuilder currentBody = new StringBuilder();
        int chapterIndex = 0;

        for (String line : lines) {
            String trimmed = line.trim();
            if (CHAPTER_PATTERN.matcher(trimmed).matches()) {
                if (currentTitle != null && currentBody.length() > 0) {
                    chapters.add(new Chapter(
                            storyId + "-ch-" + (chapterIndex + 1),
                            storyId,
                            chapterIndex,
                            currentTitle,
                            currentBody.toString().trim()
                    ));
                    chapterIndex++;
                    currentBody.setLength(0);
                }
                currentTitle = trimmed.replaceFirst("^#{1,3}\\s+", "");
            } else {
                if (currentTitle == null) {
                    currentTitle = fallbackTitle.isEmpty() ? "Chương 1" : fallbackTitle;
                }
                currentBody.append(line).append('\n');
            }
        }

        if (currentTitle != null && currentBody.length() > 0) {
            chapters.add(new Chapter(
                    storyId + "-ch-" + (chapterIndex + 1),
                    storyId,
                    chapterIndex,
                    currentTitle,
                    currentBody.toString().trim()
            ));
        }

        if (chapters.isEmpty()) {
            chapters.add(new Chapter(
                    storyId + "-ch-1",
                    storyId,
                    0,
                    "Chương 1",
                    normalized
            ));
        }

        return chapters;
    }
}
