package com.mucdem.reader.ui

import android.content.Intent
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.LayoutInflater
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.data.StoryFileImporter
import com.mucdem.reader.databinding.ActivityAddStoryBinding
import com.mucdem.reader.databinding.ItemChapterEditorBinding
import com.mucdem.reader.databinding.ItemPostedStoryBinding
import com.mucdem.reader.model.Chapter
import com.mucdem.reader.model.Story

class AddStoryActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAddStoryBinding
    private lateinit var dbHelper: StoryDatabaseHelper

    private val genreOptions = listOf("Đời thường", "Kỳ ảo", "Viễn tưởng", "Kiếm hiệp", "Tản văn", "Lịch sử")
    private var editingStoryId: String? = null
    private var editingFavorite: Boolean = false
    private val chapterDrafts = mutableListOf<ChapterDraft>()

    private data class ChapterDraft(
        var id: String,
        var title: String,
        var content: String
    )

    private val filePickerLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            if (uri == null) return@registerForActivityResult
            try {
                val rawText = StoryFileImporter.readTextFromUri(this, uri)
                val guessedTitle = StoryFileImporter.resolveDisplayName(this, uri)
                val tempId = editingStoryId ?: "import-${System.currentTimeMillis()}"
                val split = StoryFileImporter.splitIntoChapters(tempId, rawText, guessedTitle)

                chapterDrafts.clear()
                split.forEach { ch ->
                    chapterDrafts.add(ChapterDraft(ch.id, ch.title, ch.content))
                }
                if (binding.etTitle.text.isNullOrBlank()) {
                    binding.etTitle.setText(guessedTitle)
                }
                renderChapterEditors()
                binding.tvImportStatus.text = "Đã tách tự động ${split.size} chương từ tệp \"$guessedTitle\"."
            } catch (e: Exception) {
                Toast.makeText(this, "Không đọc được file: ${e.message}", Toast.LENGTH_LONG).show()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityAddStoryBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = StoryDatabaseHelper(this)

        binding.btnBackAdd.setOnClickListener { finish() }

        val spinnerAdapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, genreOptions)
        binding.spinnerGenre.adapter = spinnerAdapter

        binding.btnPickFile.setOnClickListener {
            filePickerLauncher.launch(arrayOf("text/plain", "text/markdown", "*/*"))
        }

        binding.btnAddChapterRow.setOnClickListener {
            val nextIdx = chapterDrafts.size + 1
            chapterDrafts.add(
                ChapterDraft(
                    id = "ch-${System.currentTimeMillis()}-$nextIdx",
                    title = "Chương $nextIdx",
                    content = ""
                )
            )
            renderChapterEditors()
        }

        binding.btnResetNewStory.setOnClickListener { resetToNewStoryForm() }
        binding.btnSaveStory.setOnClickListener { saveStory() }

        val initialEditId = intent.getStringExtra(EXTRA_EDIT_STORY_ID)
        if (!initialEditId.isNullOrEmpty()) {
            loadStoryForEditing(initialEditId)
        } else {
            resetToNewStoryForm()
        }

        renderPostedStories()
    }

    override fun onResume() {
        super.onResume()
        renderPostedStories()
    }

    private fun resetToNewStoryForm() {
        editingStoryId = null
        editingFavorite = false
        binding.tvAddScreenTitle.text = "Thêm & quản lý truyện"
        binding.btnResetNewStory.visibility = View.GONE
        binding.btnSaveStory.text = "Đăng truyện vào bộ nhớ offline"
        binding.etTitle.setText("")
        binding.etAuthor.setText("")
        binding.etTags.setText("")
        binding.etSynopsis.setText("")
        binding.spinnerGenre.setSelection(0)
        chapterDrafts.clear()
        chapterDrafts.add(
            ChapterDraft(
                id = "ch-${System.currentTimeMillis()}-1",
                title = "Chương 1: Mở đầu",
                content = ""
            )
        )
        renderChapterEditors()
    }

    private fun loadStoryForEditing(storyId: String) {
        val story = dbHelper.getStoryById(storyId) ?: return
        val chapters = dbHelper.getChaptersForStory(storyId)

        editingStoryId = story.id
        editingFavorite = story.isFavorite
        binding.tvAddScreenTitle.text = "Chỉnh sửa truyện"
        binding.btnResetNewStory.visibility = View.VISIBLE
        binding.btnSaveStory.text = "Lưu thay đổi"

        binding.etTitle.setText(story.title)
        binding.etAuthor.setText(story.author)
        binding.etTags.setText(story.tags)
        binding.etSynopsis.setText(story.synopsis)

        val genrePos = genreOptions.indexOf(story.genre)
        binding.spinnerGenre.setSelection(if (genrePos >= 0) genrePos else 0)

        chapterDrafts.clear()
        if (chapters.isEmpty()) {
            chapterDrafts.add(ChapterDraft("ch-${System.currentTimeMillis()}-1", "Chương 1", ""))
        } else {
            chapters.forEach { ch ->
                chapterDrafts.add(ChapterDraft(ch.id, ch.title, ch.content))
            }
        }
        renderChapterEditors()
    }

    private fun renderPostedStories() {
        val list = dbHelper.getAllStories(null, null)
        binding.tvPostedHeading.text = "Truyện đã đăng (${list.size})"
        binding.containerPostedStories.removeAllViews()

        val inflater = LayoutInflater.from(this)
        list.forEach { story ->
            val row = ItemPostedStoryBinding.inflate(inflater, binding.containerPostedStories, false)
            row.tvPostedTitle.text = story.title
            row.tvPostedMeta.text = "${story.author} · ${story.genre} · ${story.chapterCount} chương"

            row.btnEditPosted.setOnClickListener { loadStoryForEditing(story.id) }
            row.btnDeletePosted.setOnClickListener {
                AlertDialog.Builder(this)
                    .setTitle("Xóa truyện")
                    .setMessage("Xóa \"${story.title}\" khỏi danh sách truyện đã đăng?")
                    .setNegativeButton("Hủy", null)
                    .setPositiveButton("Xóa") { _, _ ->
                        dbHelper.deleteStory(story.id)
                        if (editingStoryId == story.id) {
                            resetToNewStoryForm()
                        }
                        renderPostedStories()
                    }
                    .show()
            }
            binding.containerPostedStories.addView(row.root)
        }
    }

    private fun renderChapterEditors() {
        binding.tvChapterEditorHeading.text = "Các chương & tiêu đề (${chapterDrafts.size})"
        binding.containerChapterEditors.removeAllViews()
        val inflater = LayoutInflater.from(this)

        chapterDrafts.forEachIndexed { index, draft ->
            val itemBinding = ItemChapterEditorBinding.inflate(inflater, binding.containerChapterEditors, false)
            itemBinding.etChapterTitle.setText(draft.title)
            itemBinding.etChapterContent.setText(draft.content)
            itemBinding.btnRemoveChapter.visibility = if (chapterDrafts.size > 1) View.VISIBLE else View.GONE

            itemBinding.etChapterTitle.addTextChangedListener(simpleWatcher { text ->
                draft.title = text
            })
            itemBinding.etChapterContent.addTextChangedListener(simpleWatcher { text ->
                draft.content = text
            })
            itemBinding.btnRemoveChapter.setOnClickListener {
                if (chapterDrafts.size > 1) {
                    chapterDrafts.removeAt(index)
                    renderChapterEditors()
                }
            }

            binding.containerChapterEditors.addView(itemBinding.root)
        }
    }

    private fun saveStory() {
        val title = binding.etTitle.text?.toString()?.trim().orEmpty()
        val author = binding.etAuthor.text?.toString()?.trim().orEmpty().ifEmpty { "Chưa rõ tác giả" }
        val genre = binding.spinnerGenre.selectedItem?.toString() ?: "Đời thường"
        val tags = binding.etTags.text?.toString()?.trim().orEmpty().ifEmpty { genre }
        val synopsis = binding.etSynopsis.text?.toString()?.trim().orEmpty()

        if (title.isEmpty()) {
            binding.etTitle.error = "Vui lòng nhập tên truyện"
            return
        }

        val storyId = editingStoryId ?: "story-${System.currentTimeMillis()}"
        val chapters = chapterDrafts
            .mapIndexedNotNull { idx, draft ->
                val cleanBody = draft.content.trim()
                if (cleanBody.isEmpty()) return@mapIndexedNotNull null
                Chapter(
                    id = "$storyId-ch-${idx + 1}",
                    storyId = storyId,
                    index = idx,
                    title = draft.title.trim().ifEmpty { "Chương ${idx + 1}" },
                    content = cleanBody
                )
            }

        if (chapters.isEmpty()) {
            Toast.makeText(this, "Vui lòng nhập nội dung cho ít nhất một chương", Toast.LENGTH_SHORT).show()
            return
        }

        val finalSynopsis = synopsis.ifEmpty {
            chapters.first().content.take(140).replace('\n', ' ') +
                if (chapters.first().content.length > 140) "..." else ""
        }

        val story = Story(
            id = storyId,
            title = title,
            author = author,
            genre = genre,
            synopsis = finalSynopsis,
            isFavorite = editingFavorite,
            updatedAt = System.currentTimeMillis(),
            chapterCount = chapters.size,
            tags = tags
        )

        dbHelper.saveStory(story, chapters)
        Toast.makeText(
            this,
            if (editingStoryId != null) "Đã cập nhật \"$title\"" else "Đã đăng \"$title\" (${chapters.size} chương)",
            Toast.LENGTH_SHORT
        ).show()

        val intent = Intent(this, StoryDetailActivity::class.java)
        intent.putExtra(StoryDetailActivity.EXTRA_STORY_ID, storyId)
        startActivity(intent)
        finish()
    }

    private fun simpleWatcher(onChanged: (String) -> Unit) = object : TextWatcher {
        override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
        override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
            onChanged(s?.toString().orEmpty())
        }
        override fun afterTextChanged(s: Editable?) = Unit
    }

    companion object {
        const val EXTRA_EDIT_STORY_ID = "extra_edit_story_id"
    }
}
