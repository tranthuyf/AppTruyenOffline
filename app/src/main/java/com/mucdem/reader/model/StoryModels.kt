package com.mucdem.reader.model

data class Chapter(
    val id: String,
    val storyId: String,
    val index: Int,
    val title: String,
    val content: String
)

data class Story(
    val id: String,
    val title: String,
    val author: String,
    val genre: String,
    val synopsis: String,
    val isFavorite: Boolean = false,
    val updatedAt: Long = System.currentTimeMillis(),
    val chapterCount: Int = 0,
    val tags: String = ""
)

data class BookmarkItem(
    val id: String,
    val storyId: String,
    val chapterIndex: Int,
    val chapterTitle: String,
    val note: String,
    val scrollPercent: Int,
    val createdAt: Long = System.currentTimeMillis()
)

data class ReadingProgress(
    val storyId: String,
    val chapterIndex: Int,
    val scrollPercent: Int,
    val lastReadAt: Long = System.currentTimeMillis()
)

enum class ReaderTheme(
    val id: String,
    val label: String,
    val bgHex: String,
    val surfaceHex: String,
    val textHex: String,
    val mutedHex: String,
    val borderHex: String,
    val accentHex: String
) {
    LIGHT(
        id = "light",
        label = "Sáng",
        bgHex = "#F8F8F6",
        surfaceHex = "#FFFFFF",
        textHex = "#1B1D22",
        mutedHex = "#5D636F",
        borderHex = "#E4E4DF",
        accentHex = "#1F4E5F"
    ),
    SEPIA(
        id = "sepia",
        label = "Vàng dịu",
        bgHex = "#F3EBDC",
        surfaceHex = "#FAF4E8",
        textHex = "#32291E",
        mutedHex = "#72634F",
        borderHex = "#E2D5BE",
        accentHex = "#7A4E24"
    ),
    DUSK(
        id = "dusk",
        label = "Xám mắt",
        bgHex = "#23262C",
        surfaceHex = "#2B2F37",
        textHex = "#DCDFE4",
        mutedHex = "#9AA1AE",
        borderHex = "#383D47",
        accentHex = "#7CB7CB"
    ),
    OLED(
        id = "oled",
        label = "Đêm OLED",
        bgHex = "#0C0D10",
        surfaceHex = "#15171C",
        textHex = "#C9CDD4",
        mutedHex = "#818896",
        borderHex = "#252932",
        accentHex = "#7CB7CB"
    );

    companion object {
        fun fromId(id: String?): ReaderTheme =
            entries.firstOrNull { it.id == id } ?: LIGHT
    }
}

enum class ReaderFont(val id: String, val label: String) {
    SERIF("serif", "Sách in"),
    SANS("sans", "Hiện đại"),
    MONO("mono", "Bản thảo");

    companion object {
        fun fromId(id: String?): ReaderFont =
            entries.firstOrNull { it.id == id } ?: SERIF
    }
}

data class ReaderPreferences(
    val theme: ReaderTheme = ReaderTheme.LIGHT,
    val font: ReaderFont = ReaderFont.SERIF,
    val fontSizeSp: Int = 18,
    val lineSpacingMultiplier: Float = 1.65f,
    val horizontalPaddingDp: Int = 22,
    val dimLevelPercent: Int = 0,
    val justifyText: Boolean = true
)

data class AuthorProfile(
    val fullName: String,
    val studentId: String,
    val className: String,
    val courseName: String,
    val penName: String,
    val role: String,
    val location: String,
    val email: String,
    val githubUrl: String,
    val bio: String
)
