package com.mucdem.reader.prefs

import android.content.Context
import android.content.SharedPreferences
import com.mucdem.reader.model.AuthorProfile
import com.mucdem.reader.model.ReaderFont
import com.mucdem.reader.model.ReaderPreferences
import com.mucdem.reader.model.ReaderTheme

class ReaderPreferencesManager(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun loadReaderPreferences(): ReaderPreferences {
        return ReaderPreferences(
            theme = ReaderTheme.fromId(prefs.getString(KEY_THEME, ReaderTheme.LIGHT.id)),
            font = ReaderFont.fromId(prefs.getString(KEY_FONT, ReaderFont.SERIF.id)),
            fontSizeSp = prefs.getInt(KEY_FONT_SIZE, 18),
            lineSpacingMultiplier = prefs.getFloat(KEY_LINE_SPACING, 1.65f),
            horizontalPaddingDp = prefs.getInt(KEY_PADDING_DP, 22),
            dimLevelPercent = prefs.getInt(KEY_DIM_LEVEL, 0),
            justifyText = prefs.getBoolean(KEY_JUSTIFY, true)
        )
    }

    fun saveReaderPreferences(value: ReaderPreferences) {
        prefs.edit()
            .putString(KEY_THEME, value.theme.id)
            .putString(KEY_FONT, value.font.id)
            .putInt(KEY_FONT_SIZE, value.fontSizeSp)
            .putFloat(KEY_LINE_SPACING, value.lineSpacingMultiplier)
            .putInt(KEY_PADDING_DP, value.horizontalPaddingDp)
            .putInt(KEY_DIM_LEVEL, value.dimLevelPercent)
            .putBoolean(KEY_JUSTIFY, value.justifyText)
            .apply()
    }

    fun loadAuthorProfile(): AuthorProfile {
        return AuthorProfile(
            fullName = prefs.getString(KEY_AUTHOR_NAME, "Trần Thị Thùy") ?: "Trần Thị Thùy",
            studentId = prefs.getString(KEY_AUTHOR_STUDENT_ID, "K235480106070") ?: "K235480106070",
            className = prefs.getString(KEY_AUTHOR_CLASS, "K59KTPK01") ?: "K59KTPK01",
            courseName = prefs.getString(
                KEY_AUTHOR_COURSE,
                "Phát triển ứng dụng trên thiết bị di động"
            ) ?: "Phát triển ứng dụng trên thiết bị di động",
            penName = prefs.getString(KEY_AUTHOR_PEN, "Mực Đêm Studio") ?: "Mực Đêm Studio",
            role = prefs.getString(KEY_AUTHOR_ROLE, "Sinh viên thực hiện & Tác giả dự án")
                ?: "Sinh viên thực hiện & Tác giả dự án",
            location = prefs.getString(KEY_AUTHOR_LOCATION, "Việt Nam") ?: "Việt Nam",
            email = prefs.getString(KEY_AUTHOR_EMAIL, "tranthuy0976863652@gmail.com")
                ?: "tranthuy0976863652@gmail.com",
            githubUrl = prefs.getString(
                KEY_AUTHOR_GITHUB,
                "https://github.com/your-username/muc-dem-reader"
            ) ?: "https://github.com/your-username/muc-dem-reader",
            bio = prefs.getString(
                KEY_AUTHOR_BIO,
                "Đồ án xây dựng ứng dụng đọc truyện offline trên Android bằng Kotlin và Java, cho phép tùy chỉnh giao diện đọc linh hoạt và quản lý truyện đã đăng cục bộ."
            ) ?: ""
        )
    }

    fun saveAuthorProfile(profile: AuthorProfile) {
        prefs.edit()
            .putString(KEY_AUTHOR_NAME, profile.fullName)
            .putString(KEY_AUTHOR_STUDENT_ID, profile.studentId)
            .putString(KEY_AUTHOR_CLASS, profile.className)
            .putString(KEY_AUTHOR_COURSE, profile.courseName)
            .putString(KEY_AUTHOR_PEN, profile.penName)
            .putString(KEY_AUTHOR_ROLE, profile.role)
            .putString(KEY_AUTHOR_LOCATION, profile.location)
            .putString(KEY_AUTHOR_EMAIL, profile.email)
            .putString(KEY_AUTHOR_GITHUB, profile.githubUrl)
            .putString(KEY_AUTHOR_BIO, profile.bio)
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "muc_dem_prefs"
        private const val KEY_THEME = "reader_theme"
        private const val KEY_FONT = "reader_font"
        private const val KEY_FONT_SIZE = "reader_font_size"
        private const val KEY_LINE_SPACING = "reader_line_spacing"
        private const val KEY_PADDING_DP = "reader_padding_dp"
        private const val KEY_DIM_LEVEL = "reader_dim_level"
        private const val KEY_JUSTIFY = "reader_justify"

        private const val KEY_AUTHOR_NAME = "author_name"
        private const val KEY_AUTHOR_STUDENT_ID = "author_student_id"
        private const val KEY_AUTHOR_CLASS = "author_class"
        private const val KEY_AUTHOR_COURSE = "author_course"
        private const val KEY_AUTHOR_PEN = "author_pen"
        private const val KEY_AUTHOR_ROLE = "author_role"
        private const val KEY_AUTHOR_LOCATION = "author_location"
        private const val KEY_AUTHOR_EMAIL = "author_email"
        private const val KEY_AUTHOR_GITHUB = "author_github"
        private const val KEY_AUTHOR_BIO = "author_bio"
    }
}
