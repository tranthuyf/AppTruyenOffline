package com.mucdem.reader.ui

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.chip.Chip
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.databinding.ActivityStoryDetailBinding
import com.mucdem.reader.databinding.ItemChapterRowBinding
import com.mucdem.reader.model.Chapter
import com.mucdem.reader.model.Story

class StoryDetailActivity : AppCompatActivity() {

    private lateinit var binding: ActivityStoryDetailBinding
    private lateinit var dbHelper: StoryDatabaseHelper

    private var storyId: String = ""
    private var currentStory: Story? = null
    private var chapters: List<Chapter> = emptyList()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityStoryDetailBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = StoryDatabaseHelper(this)
        storyId = intent.getStringExtra(EXTRA_STORY_ID).orEmpty()
        if (storyId.isEmpty()) {
            finish()
            return
        }

        binding.btnBackDetail.setOnClickListener { finish() }

        binding.btnEditStory.setOnClickListener {
            val intent = Intent(this, AddStoryActivity::class.java)
            intent.putExtra(AddStoryActivity.EXTRA_EDIT_STORY_ID, storyId)
            startActivity(intent)
        }

        binding.btnDeleteStory.setOnClickListener {
            val s = currentStory ?: return@setOnClickListener
            AlertDialog.Builder(this)
                .setTitle("Xóa truyện")
                .setMessage("Bạn có chắc muốn xóa \"${s.title}\" khỏi bộ nhớ offline?")
                .setNegativeButton("Hủy", null)
                .setPositiveButton("Xóa") { _, _ ->
                    dbHelper.deleteStory(storyId)
                    Toast.makeText(this, "Đã xóa \"${s.title}\"", Toast.LENGTH_SHORT).show()
                    finish()
                }
                .show()
        }

        binding.btnFavoriteDetail.setOnClickListener {
            val s = currentStory ?: return@setOnClickListener
            dbHelper.toggleFavorite(s.id, !s.isFavorite)
            renderDetail()
        }

        binding.btnStartReading.setOnClickListener {
            val progress = dbHelper.getProgress(storyId)
            val startIdx = progress?.chapterIndex?.coerceIn(0, (chapters.size - 1).coerceAtLeast(0)) ?: 0
            openReaderAtChapter(startIdx)
        }
    }

    override fun onResume() {
        super.onResume()
        renderDetail()
    }

    private fun renderDetail() {
        val story = dbHelper.getStoryById(storyId)
        if (story == null) {
            finish()
            return
        }
        currentStory = story
        chapters = dbHelper.getChaptersForStory(storyId)

        binding.tvCoverTitle.text = story.title
        binding.tvCoverAuthor.text = story.author
        binding.tvDetailTitle.text = story.title
        binding.tvDetailMeta.text = "${story.genre} · ${story.author} · ${chapters.size} chương"
        binding.tvDetailSynopsis.text = story.synopsis
        binding.tvChapterListHeading.text = "Danh sách chương (${chapters.size})"

        binding.btnFavoriteDetail.text = if (story.isFavorite) "Đã thích" else "Yêu thích"

        val progress = dbHelper.getProgress(storyId)
        binding.btnStartReading.text = if (progress != null && chapters.isNotEmpty()) {
            "Đọc tiếp chương ${(progress.chapterIndex + 1).coerceAtMost(chapters.size)}"
        } else {
            "Bắt đầu đọc"
        }

        // Render tag chips
        binding.chipGroupTags.removeAllViews()
        val tagList = story.tags
            .split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .ifEmpty { listOf(story.genre) }

        tagList.forEach { tag ->
            val chip = Chip(this).apply {
                text = "#$tag"
                isClickable = false
            }
            binding.chipGroupTags.addView(chip)
        }

        // Render clickable chapter list
        binding.containerChapters.removeAllViews()
        val inflater = LayoutInflater.from(this)
        chapters.forEachIndexed { idx, chapter ->
            val rowBinding = ItemChapterRowBinding.inflate(inflater, binding.containerChapters, false)
            rowBinding.tvChapterRowTitle.text = "${idx + 1}. ${chapter.title}"
            val isCurrent = progress?.chapterIndex == idx
            rowBinding.tvChapterRowMeta.text = if (isCurrent && progress != null) {
                "Đang đọc · ${progress.scrollPercent}%"
            } else {
                "Chạm để đọc chương này"
            }
            rowBinding.root.setOnClickListener { openReaderAtChapter(idx) }
            binding.containerChapters.addView(rowBinding.root)
        }
    }

    private fun openReaderAtChapter(chapterIndex: Int) {
        val intent = Intent(this, ReaderActivity::class.java)
        intent.putExtra(ReaderActivity.EXTRA_STORY_ID, storyId)
        intent.putExtra(ReaderActivity.EXTRA_CHAPTER_INDEX, chapterIndex)
        startActivity(intent)
    }

    companion object {
        const val EXTRA_STORY_ID = "extra_story_id"
    }
}
