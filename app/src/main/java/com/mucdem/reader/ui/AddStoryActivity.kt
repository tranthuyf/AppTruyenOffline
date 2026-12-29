package com.mucdem.reader.ui

import android.content.Intent
import android.os.Bundle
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
import com.mucdem.reader.databinding.DialogEditChapterBinding
import com.mucdem.reader.databinding.ItemChapterEditorBinding
import com.mucdem.reader.databinding.ItemPostedStoryBinding
import com.mucdem.reader.model.Chapter
import com.mucdem.reader.model.Story
import java.util.concurrent.Executors

class AddStoryActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAddStoryBinding
    private lateinit var dbHelper: StoryDatabaseHelper

    private val backgroundExecutor = Executors.newSingleThreadExecutor()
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
            binding.btnPickFile.isEnabled = false
            binding.tvImportStatus.text = "Đang đọc và tách chương ở nền..."

            backgroundExecutor.execute {
                try {
                    val rawText = StoryFileImporter.readTextFromUri(this, uri)
                    val guessedTitle = StoryFileImporter.resolveDisplayName(this, uri)
                    val tempId = editingStoryId ?: "import-${System.currentTimeMillis()}"
                    val split = StoryFileImporter.splitIntoChapters(tempId, rawText, guessedTitle)

                    runOnUiThread {
                        if (isFinishing || isDestroyed) return@runOnUiThread
                        chapterDrafts.clear()
                        split.forEach { ch ->
                            chapterDrafts.add(ChapterDraft(ch.id, ch.title, ch.content))
                        }
                        if (binding.etTitle.text.isNullOrBlank()) {
                            binding.etTitle.setText(guessedTitle)
                        }
                        renderChapterList()
                        binding.tvImportStatus.text =
                            "Đã nạp nhanh ${split.size} chương từ \"$guessedTitle\". Nhấn vào từng chương để sửa."
                        binding.btnPickFile.isEnabled = true
                    }
                } catch (e: Exception) {
                    runOnUiThread {
                        if (isFinishing || isDestroyed) return@runOnUiThread
                        binding.btnPickFile.isEnabled = true
                        binding.tvImportStatus.text = "Lỗi đọc tệp. Hãy thử file UTF-8 (.txt / .md)."
                        Toast.makeText(this, "Không đọc được file: ${e.message}", Toast.LENGTH_LONG).show()
                    }
                }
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
            openSingleChapterDialog(index = -1)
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

    override fun onDestroy() {
        backgroundExecutor.shutdown()
        super.onDestroy()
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
        renderChapterList()
    }

    private fun loadStoryForEditing(storyId: String) {
        val story = dbHelper.getStoryById(storyId) ?: return
        val chapters = dbHelper.getChaptersForStory(storyId)

        editingStoryId = story.id
        editingFavorite = story.isFavorite
        binding.tvAddScreenTitle.text = "Chỉnh sửa truyện"
        binding.btnResetNewStory.visibility = View.VISIBLE
        binding.btnSaveStory.text = "Lưu thông tin truyện"

        binding.etTitle.setText(story.title)
        binding.etAuthor.setText(story.author)
        binding.etTags.setText(story.tags)
        binding.etSynopsis.setText(story.synopsis)

        val genrePos = genreOptions.indexOf(story.genre)
        binding.spinnerGenre.setSelection(if (genrePos >= 0) genrePos else 0)

        chapterDrafts.clear()
        chapters.forEach { ch ->
            chapterDrafts.add(ChapterDraft(ch.id, ch.title, ch.content))
        }
        renderChapterList()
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

    private fun renderChapterList() {
        binding.tvChapterEditorHeading.text = "Danh sách chương gọn (${chapterDrafts.size})"
        binding.containerChapterEditors.removeAllViews()
        val inflater = LayoutInflater.from(this)

        chapterDrafts.forEachIndexed { index, draft ->
            val itemBinding = ItemChapterEditorBinding.inflate(inflater, binding.containerChapterEditors, false)
            itemBinding.tvChapterItemTitle.text = "${index + 1}. ${draft.title}"

            val words = draft.content.trim().split(Regex("\\s+")).count { it.isNotEmpty() }
            val snippet = draft.content.trim().replace('\n', ' ').take(48)
            itemBinding.tvChapterItemPreview.text = "$words từ · $snippet"

            itemBinding.rowChapterTap.setOnClickListener { openSingleChapterDialog(index) }
            itemBinding.btnEditChapter.setOnClickListener { openSingleChapterDialog(index) }

            itemBinding.btnRemoveChapter.visibility = if (chapterDrafts.size > 1) View.VISIBLE else View.GONE
            itemBinding.btnRemoveChapter.setOnClickListener {
                if (chapterDrafts.size <= 1) return@setOnClickListener
                val removed = chapterDrafts.removeAt(index)
                val storyId = editingStoryId
                if (storyId != null) {
                    backgroundExecutor.execute {
                        dbHelper.deleteChapterAndReindex(storyId, removed.id)
                        runOnUiThread {
                            if (isFinishing || isDestroyed) return@runOnUiThread
                            renderChapterList()
                            renderPostedStories()
                            Toast.makeText(this, "Đã xóa \"${removed.title}\"", Toast.LENGTH_SHORT).show()
                        }
                    }
                } else {
                    renderChapterList()
                }
            }

            binding.containerChapterEditors.addView(itemBinding.root)
        }
    }

    private fun openSingleChapterDialog(index: Int) {
        val isNew = index < 0
        val existing = if (isNew) null else chapterDrafts[index]
        val dialogBinding = DialogEditChapterBinding.inflate(LayoutInflater.from(this))

        dialogBinding.etDialogChapterTitle.setText(
            existing?.title ?: "Chương ${chapterDrafts.size + 1}"
        )
        dialogBinding.etDialogChapterContent.setText(existing?.content.orEmpty())

        AlertDialog.Builder(this)
            .setTitle(if (isNew) "Thêm chương mới" else "Sửa chương ${index + 1}")
            .setView(dialogBinding.root)
            .setNegativeButton("Hủy", null)
            .setPositiveButton("Lưu chương") { _, _ ->
                val cleanTitle = dialogBinding.etDialogChapterTitle.text?.toString()?.trim().orEmpty()
                    .ifEmpty { "Chương ${if (isNew) chapterDrafts.size + 1 else index + 1}" }
                val cleanContent = dialogBinding.etDialogChapterContent.text?.toString()?.trim().orEmpty()

                if (cleanContent.isEmpty()) {
                    Toast.makeText(this, "Nội dung chương không được để trống", Toast.LENGTH_SHORT).show()
                    return@setPositiveButton
                }

                val targetIndex = if (isNew) chapterDrafts.size else index
                val chapterId = existing?.id ?: "${editingStoryId ?: "draft"}-ch-${System.currentTimeMillis()}"
                val updatedDraft = ChapterDraft(chapterId, cleanTitle, cleanContent)

                if (isNew) {
                    chapterDrafts.add(updatedDraft)
                } else {
                    chapterDrafts[index] = updatedDraft
                }
                renderChapterList()

                // Fast single-chapter save straight to SQLite when editing an existing story
                val activeStoryId = editingStoryId
                if (activeStoryId != null) {
                    backgroundExecutor.execute {
                        dbHelper.upsertChapter(
                            Chapter(
                                id = chapterId,
                                storyId = activeStoryId,
                                index = targetIndex,
                                title = cleanTitle,
                                content = cleanContent
                            )
                        )
                        runOnUiThread {
                            if (isFinishing || isDestroyed) return@runOnUiThread
                            renderPostedStories()
                            Toast.makeText(this, "Đã lưu ngay \"$cleanTitle\"", Toast.LENGTH_SHORT).show()
                        }
                    }
                } else {
                    Toast.makeText(this, "Đã thêm \"$cleanTitle\" vào nháp", Toast.LENGTH_SHORT).show()
                }
            }
            .show()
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
        if (chapterDrafts.isEmpty()) {
            Toast.makeText(this, "Vui lòng thêm ít nhất một chương trước khi đăng", Toast.LENGTH_SHORT).show()
            return
        }

        val storyId = editingStoryId ?: "story-${System.currentTimeMillis()}"
        val chapters = chapterDrafts.mapIndexed { idx, draft ->
            Chapter(
                id = if (draft.id.startsWith("draft-")) "$storyId-ch-${idx + 1}" else draft.id,
                storyId = storyId,
                index = idx,
                title = draft.title.trim().ifEmpty { "Chương ${idx + 1}" },
                content = draft.content.trim()
            )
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

        binding.btnSaveStory.isEnabled = false
        backgroundExecutor.execute {
            dbHelper.saveStory(story, chapters)
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                binding.btnSaveStory.isEnabled = true
                Toast.makeText(
                    this,
                    if (editingStoryId != null) "Đã lưu \"$title\"" else "Đã đăng \"$title\" (${chapters.size} chương)",
                    Toast.LENGTH_SHORT
                ).show()

                val intent = Intent(this, StoryDetailActivity::class.java)
                intent.putExtra(StoryDetailActivity.EXTRA_STORY_ID, storyId)
                startActivity(intent)
                finish()
            }
        }
    }

    companion object {
        const val EXTRA_EDIT_STORY_ID = "extra_edit_story_id"
    }
}
