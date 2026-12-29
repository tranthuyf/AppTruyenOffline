package com.mucdem.reader.ui

import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.text.Layout
import android.util.TypedValue
import android.view.LayoutInflater
import android.view.View
import android.widget.EditText
import android.widget.SeekBar
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.isVisible
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.databinding.ActivityReaderBinding
import com.mucdem.reader.databinding.BottomSheetReaderSettingsBinding
import com.mucdem.reader.model.BookmarkItem
import com.mucdem.reader.model.Chapter
import com.mucdem.reader.model.ReaderFont
import com.mucdem.reader.model.ReaderPreferences
import com.mucdem.reader.model.ReaderTheme
import com.mucdem.reader.model.ReadingProgress
import com.mucdem.reader.model.Story
import com.mucdem.reader.prefs.ReaderPreferencesManager

class ReaderActivity : AppCompatActivity() {

    private lateinit var binding: ActivityReaderBinding
    private lateinit var dbHelper: StoryDatabaseHelper
    private lateinit var prefsManager: ReaderPreferencesManager

    private var story: Story? = null
    private var chapters: List<Chapter> = emptyList()
    private var currentChapterIndex: Int = 0
    private var currentScrollPercent: Int = 0
    private var preferences: ReaderPreferences = ReaderPreferences()
    private var barsVisible: Boolean = true

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityReaderBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = StoryDatabaseHelper(this)
        prefsManager = ReaderPreferencesManager(this)
        preferences = prefsManager.loadReaderPreferences()

        val storyId = intent.getStringExtra(EXTRA_STORY_ID)
        if (storyId.isNullOrEmpty()) {
            finish()
            return
        }

        story = dbHelper.getStoryById(storyId)
        chapters = dbHelper.getChaptersForStory(storyId)
        if (story == null || chapters.isEmpty()) {
            Toast.makeText(this, "Không tìm thấy nội dung truyện", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        val requestedChapter = intent.getIntExtra(EXTRA_CHAPTER_INDEX, -1)
        val savedProgress = dbHelper.getProgress(storyId)
        if (requestedChapter in chapters.indices) {
            currentChapterIndex = requestedChapter
            currentScrollPercent =
                if (savedProgress != null && savedProgress.chapterIndex == requestedChapter)
                    savedProgress.scrollPercent.coerceIn(0, 100)
                else 0
        } else if (savedProgress != null) {
            currentChapterIndex = savedProgress.chapterIndex.coerceIn(0, chapters.lastIndex)
            currentScrollPercent = savedProgress.scrollPercent.coerceIn(0, 100)
        }

        setupListeners()
        applyReaderPreferences()
        renderChapter(restoreScroll = true)
    }

    private fun setupListeners() {
        binding.btnBack.setOnClickListener { finish() }
        binding.btnToc.setOnClickListener { showTocDialog() }
        binding.btnBookmark.setOnClickListener { showBookmarkDialog() }
        binding.btnCustomize.setOnClickListener { showSettingsSheet() }

        binding.btnPrevChapter.setOnClickListener {
            if (currentChapterIndex > 0) {
                currentChapterIndex--
                currentScrollPercent = 0
                renderChapter(restoreScroll = false)
            }
        }

        binding.btnNextChapter.setOnClickListener {
            if (currentChapterIndex < chapters.lastIndex) {
                currentChapterIndex++
                currentScrollPercent = 0
                renderChapter(restoreScroll = false)
            }
        }

        binding.tvContent.setOnClickListener {
            barsVisible = !barsVisible
            binding.topBar.isVisible = barsVisible
            binding.bottomBar.isVisible = barsVisible
        }

        binding.scrollReader.setOnScrollChangeListener { _, _, scrollY, _, _ ->
            val child = binding.scrollReader.getChildAt(0) ?: return@setOnScrollChangeListener
            val maxScroll = (child.height - binding.scrollReader.height).coerceAtLeast(1)
            currentScrollPercent = ((scrollY * 100f) / maxScroll).toInt().coerceIn(0, 100)
            updateFooterLabel()
            saveProgress()
        }
    }

    private fun renderChapter(restoreScroll: Boolean) {
        val currentStory = story ?: return
        val chapter = chapters[currentChapterIndex]

        binding.tvHeaderTitle.text = currentStory.title
        binding.tvHeaderChapter.text = chapter.title
        binding.tvChapterHeading.text = chapter.title
        binding.tvChapterCounter.text = "Chương ${currentChapterIndex + 1} / ${chapters.size}"
        binding.tvContent.text = chapter.content

        binding.btnPrevChapter.isEnabled = currentChapterIndex > 0
        binding.btnNextChapter.isEnabled = currentChapterIndex < chapters.lastIndex

        binding.scrollReader.post {
            val child = binding.scrollReader.getChildAt(0)
            if (restoreScroll && child != null && currentScrollPercent > 0) {
                val maxScroll = (child.height - binding.scrollReader.height).coerceAtLeast(0)
                binding.scrollReader.scrollTo(0, (maxScroll * currentScrollPercent) / 100)
            } else {
                binding.scrollReader.scrollTo(0, 0)
            }
            updateFooterLabel()
        }

        saveProgress()
    }

    private fun updateFooterLabel() {
        binding.tvFooterProgress.text =
            "Chương ${currentChapterIndex + 1}/${chapters.size} · $currentScrollPercent%"
        binding.progressChapter.progress = currentScrollPercent
    }

    private fun saveProgress() {
        val currentStory = story ?: return
        dbHelper.saveProgress(
            ReadingProgress(
                storyId = currentStory.id,
                chapterIndex = currentChapterIndex,
                scrollPercent = currentScrollPercent,
                lastReadAt = System.currentTimeMillis()
            )
        )
    }

    private fun applyReaderPreferences() {
        val theme = preferences.theme
        val bgColor = Color.parseColor(theme.bgHex)
        val surfaceColor = Color.parseColor(theme.surfaceHex)
        val textColor = Color.parseColor(theme.textHex)
        val mutedColor = Color.parseColor(theme.mutedHex)

        binding.readerRoot.setBackgroundColor(bgColor)
        binding.topBar.setBackgroundColor(surfaceColor)
        binding.bottomBar.setBackgroundColor(surfaceColor)

        binding.tvHeaderTitle.setTextColor(textColor)
        binding.tvHeaderChapter.setTextColor(mutedColor)
        binding.tvChapterCounter.setTextColor(mutedColor)
        binding.tvChapterHeading.setTextColor(textColor)
        binding.tvContent.setTextColor(textColor)
        binding.tvFooterProgress.setTextColor(mutedColor)

        binding.btnBack.setColorFilter(textColor)
        binding.btnBookmark.setColorFilter(textColor)
        binding.btnToc.setColorFilter(textColor)
        binding.btnCustomize.setColorFilter(textColor)

        val typeface = when (preferences.font) {
            ReaderFont.SERIF -> Typeface.SERIF
            ReaderFont.SANS -> Typeface.SANS_SERIF
            ReaderFont.MONO -> Typeface.MONOSPACE
        }
        binding.tvContent.typeface = typeface

        binding.tvContent.setTextSize(TypedValue.COMPLEX_UNIT_SP, preferences.fontSizeSp.toFloat())
        binding.tvContent.setLineSpacing(0f, preferences.lineSpacingMultiplier)

        val padPx = TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            preferences.horizontalPaddingDp.toFloat(),
            resources.displayMetrics
        ).toInt()
        binding.contentContainer.setPadding(padPx, binding.contentContainer.paddingTop, padPx, binding.contentContainer.paddingBottom)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            binding.tvContent.justificationMode =
                if (preferences.justifyText) Layout.JUSTIFICATION_MODE_INTER_WORD
                else Layout.JUSTIFICATION_MODE_NONE
        }

        val dimAlpha = (preferences.dimLevelPercent.coerceIn(0, 60) / 100f)
        binding.dimOverlay.alpha = dimAlpha
    }

    private fun showSettingsSheet() {
        val dialog = BottomSheetDialog(this)
        val sheetBinding = BottomSheetReaderSettingsBinding.inflate(LayoutInflater.from(this))
        dialog.setContentView(sheetBinding.root)

        fun syncLabels() {
            sheetBinding.tvFontSizeVal.text = "${preferences.fontSizeSp}sp"
            sheetBinding.tvLineSpacingVal.text = String.format("%.2f", preferences.lineSpacingMultiplier)
            sheetBinding.tvPaddingVal.text = "${preferences.horizontalPaddingDp}dp"
            sheetBinding.tvDimVal.text = "${preferences.dimLevelPercent}%"
            sheetBinding.switchJustify.isChecked = preferences.justifyText
        }

        fun persistAndApply() {
            prefsManager.saveReaderPreferences(preferences)
            applyReaderPreferences()
            syncLabels()
        }

        sheetBinding.seekFontSize.progress = (preferences.fontSizeSp - 14).coerceIn(0, 18)
        sheetBinding.seekLineSpacing.progress = ((preferences.lineSpacingMultiplier - 1.3f) * 20).toInt().coerceIn(0, 20)
        sheetBinding.seekPadding.progress = ((preferences.horizontalPaddingDp - 12) / 4).coerceIn(0, 9)
        sheetBinding.seekDim.progress = preferences.dimLevelPercent.coerceIn(0, 60)
        syncLabels()

        sheetBinding.btnThemeLight.setOnClickListener {
            preferences = preferences.copy(theme = ReaderTheme.LIGHT)
            persistAndApply()
        }
        sheetBinding.btnThemeSepia.setOnClickListener {
            preferences = preferences.copy(theme = ReaderTheme.SEPIA)
            persistAndApply()
        }
        sheetBinding.btnThemeDusk.setOnClickListener {
            preferences = preferences.copy(theme = ReaderTheme.DUSK)
            persistAndApply()
        }
        sheetBinding.btnThemeOled.setOnClickListener {
            preferences = preferences.copy(theme = ReaderTheme.OLED)
            persistAndApply()
        }

        sheetBinding.btnFontSerif.setOnClickListener {
            preferences = preferences.copy(font = ReaderFont.SERIF)
            persistAndApply()
        }
        sheetBinding.btnFontSans.setOnClickListener {
            preferences = preferences.copy(font = ReaderFont.SANS)
            persistAndApply()
        }
        sheetBinding.btnFontMono.setOnClickListener {
            preferences = preferences.copy(font = ReaderFont.MONO)
            persistAndApply()
        }

        sheetBinding.seekFontSize.setOnSeekBarChangeListener(simpleSeekListener { value ->
            preferences = preferences.copy(fontSizeSp = 14 + value)
            persistAndApply()
        })

        sheetBinding.seekLineSpacing.setOnSeekBarChangeListener(simpleSeekListener { value ->
            preferences = preferences.copy(lineSpacingMultiplier = 1.3f + (value / 20f))
            persistAndApply()
        })

        sheetBinding.seekPadding.setOnSeekBarChangeListener(simpleSeekListener { value ->
            preferences = preferences.copy(horizontalPaddingDp = 12 + value * 4)
            persistAndApply()
        })

        sheetBinding.seekDim.setOnSeekBarChangeListener(simpleSeekListener { value ->
            preferences = preferences.copy(dimLevelPercent = value)
            persistAndApply()
        })

        sheetBinding.switchJustify.setOnCheckedChangeListener { _, isChecked ->
            preferences = preferences.copy(justifyText = isChecked)
            persistAndApply()
        }

        sheetBinding.btnResetPrefs.setOnClickListener {
            preferences = ReaderPreferences()
            sheetBinding.seekFontSize.progress = 4
            sheetBinding.seekLineSpacing.progress = 7
            sheetBinding.seekPadding.progress = 2
            sheetBinding.seekDim.progress = 0
            persistAndApply()
        }

        dialog.show()
    }

    private fun showTocDialog() {
        val titles = chapters.mapIndexed { idx, ch ->
            if (idx == currentChapterIndex) "${ch.title} (Đang đọc)" else ch.title
        }.toTypedArray()

        AlertDialog.Builder(this)
            .setTitle("Mục lục chương")
            .setItems(titles) { _, which ->
                currentChapterIndex = which
                currentScrollPercent = 0
                renderChapter(restoreScroll = false)
            }
            .setNeutralButton("Xem dấu trang") { _, _ -> showBookmarksListDialog() }
            .setNegativeButton("Đóng", null)
            .show()
    }

    private fun showBookmarkDialog() {
        val currentStory = story ?: return
        val chapter = chapters[currentChapterIndex]
        val noteInput = EditText(this).apply {
            hint = "Ghi chú ngắn (tùy chọn)..."
            setPadding(48, 32, 48, 32)
        }

        AlertDialog.Builder(this)
            .setTitle("Lưu dấu trang")
            .setMessage("${chapter.title} · $currentScrollPercent%")
            .setView(noteInput)
            .setNegativeButton("Hủy", null)
            .setPositiveButton("Lưu") { _, _ ->
                val note = noteInput.text?.toString()?.trim().orEmpty()
                    .ifEmpty { "Dấu trang tại $currentScrollPercent%" }
                dbHelper.addBookmark(
                    BookmarkItem(
                        id = "bm-${System.currentTimeMillis()}",
                        storyId = currentStory.id,
                        chapterIndex = currentChapterIndex,
                        chapterTitle = chapter.title,
                        note = note,
                        scrollPercent = currentScrollPercent
                    )
                )
                Toast.makeText(this, "Đã lưu dấu trang", Toast.LENGTH_SHORT).show()
            }
            .show()
    }

    private fun showBookmarksListDialog() {
        val currentStory = story ?: return
        val list = dbHelper.getBookmarksForStory(currentStory.id)
        if (list.isEmpty()) {
            AlertDialog.Builder(this)
                .setTitle("Dấu trang")
                .setMessage("Chưa có dấu trang nào cho truyện này.")
                .setPositiveButton("Đóng", null)
                .show()
            return
        }

        val labels = list.map { "${it.chapterTitle} (${it.scrollPercent}%) — ${it.note}" }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("Dấu trang đã lưu")
            .setItems(labels) { _, which ->
                val chosen = list[which]
                currentChapterIndex = chosen.chapterIndex.coerceIn(0, chapters.lastIndex)
                currentScrollPercent = chosen.scrollPercent
                renderChapter(restoreScroll = true)
            }
            .setNegativeButton("Đóng", null)
            .show()
    }

    private fun simpleSeekListener(onChanged: (Int) -> Unit) = object : SeekBar.OnSeekBarChangeListener {
        override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
            if (fromUser) onChanged(progress)
        }
        override fun onStartTrackingTouch(seekBar: SeekBar?) = Unit
        override fun onStopTrackingTouch(seekBar: SeekBar?) = Unit
    }

    companion object {
        const val EXTRA_STORY_ID = "extra_story_id"
        const val EXTRA_CHAPTER_INDEX = "extra_chapter_index"
    }
}
